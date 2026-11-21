/* Commits a profile picture to GitHub from the editor.

   POST { password, scope: "all" | <theme id>, image: "data:image/…;base64,…" }
   One commit contains BOTH the picture (public/profile/…) and the updated public/portfolio-data.json
   (profile.avatarSrc for "all", profile.themePhotos[theme].main for one theme).

   Everything secret stays on the server, set as environment variables (see .env.example):
   EDITOR_PASSWORD, GITHUB_TOKEN, GITHUB_REPO, optional GITHUB_BRANCH, GITHUB_APP_DIR, GITHUB_API_URL. */

import { NextResponse } from "next/server";
import { companies } from "@/lib/companies";
import { GhError, checkPassword, config, friendly, gh, missingConfig, preflight, sniff } from "@/lib/githubServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 3 * 1024 * 1024; // keeps the request under the host's ~4.5 MB body limit
const THEME_IDS = companies.map((c) => c.id as string);

async function commitPhoto(c: ReturnType<typeof config>, scope: string, bytes: Buffer, ext: string) {
  const prefix = c.dir ? `${c.dir}/` : "";
  const name = `avatar-${scope}-${Date.now().toString(36)}.${ext}`;
  const imagePath = `${prefix}public/profile/${name}`;
  const jsonPath = `${prefix}public/portfolio-data.json`;
  const siteUrl = `/profile/${name}`;
  const base = `/repos/${c.repo}`;
  const label = scope === "all" ? "all themes" : companies.find((x) => x.id === scope)?.name ?? scope;

  for (let attempt = 0; attempt < 2; attempt++) {
    const ref = await (await gh(c, `${base}/git/ref/heads/${encodeURI(c.branch)}`, "find the branch")).json();
    const head: string = ref.object.sha;
    const headCommit = await (await gh(c, `${base}/git/commits/${head}`, "read the latest commit")).json();

    const rawJson = await (await gh(c, `${base}/contents/${encodeURI(jsonPath)}?ref=${encodeURIComponent(head)}`, "read data", { raw: true })).text();
    let data: { profile?: Record<string, unknown> };
    try { data = JSON.parse(rawJson); } catch { throw new Error("portfolio-data.json in the repo isn't valid JSON, so I left it alone."); }
    const profile = (data.profile ??= {});
    if (scope === "all") profile.avatarSrc = siteUrl;
    else {
      const tp = (profile.themePhotos ??= {}) as Record<string, { main?: string | null; gallery?: unknown[] }>;
      tp[scope] = { ...(tp[scope] || {}), main: siteUrl };
    }

    const imgBlob = await (await gh(c, `${base}/git/blobs`, "upload the picture", { method: "POST", body: { content: bytes.toString("base64"), encoding: "base64" } })).json();
    const jsonBlob = await (await gh(c, `${base}/git/blobs`, "upload the data file", { method: "POST", body: { content: JSON.stringify(data, null, 2) + "\n", encoding: "utf-8" } })).json();
    const tree = await (await gh(c, `${base}/git/trees`, "build the commit", {
      method: "POST",
      body: { base_tree: headCommit.tree.sha, tree: [
        { path: imagePath, mode: "100644", type: "blob", sha: imgBlob.sha },
        { path: jsonPath, mode: "100644", type: "blob", sha: jsonBlob.sha },
      ] },
    })).json();
    const commit = await (await gh(c, `${base}/git/commits`, "create the commit", {
      method: "POST", body: { message: `Update profile picture (${label}) via portfolio editor`, tree: tree.sha, parents: [head] },
    })).json();
    try {
      await gh(c, `${base}/git/refs/heads/${encodeURI(c.branch)}`, "move branch", { method: "PATCH", body: { sha: commit.sha, force: false } });
    } catch (e) {
      if (e instanceof GhError && e.status === 422 && attempt === 0) continue; // someone pushed meanwhile: redo on top of it
      throw e;
    }
    return { commit: commit.sha as string, commitUrl: (commit.html_url as string) || `https://github.com/${c.repo}/commit/${commit.sha}`, path: siteUrl };
  }
  throw new Error("unreachable");
}

export async function GET() {
  const missing = missingConfig(config());
  return NextResponse.json({ configured: missing.length === 0, missing });
}

export async function POST(req: Request) {
  const c = config();
  const pre = preflight(req, c);
  if (pre) return pre;

  let body: { password?: unknown; scope?: unknown; image?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }

  const wrong = await checkPassword(req, c, body.password);
  if (wrong) return wrong;

  const scope = typeof body.scope === "string" ? body.scope : "";
  if (scope !== "all" && !THEME_IDS.includes(scope)) return NextResponse.json({ error: "Pick “every theme” or one of the themes." }, { status: 400 });

  const m = typeof body.image === "string" ? body.image.match(/^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/) : null;
  if (!m) return NextResponse.json({ error: "That isn't a JPEG, PNG or WebP picture." }, { status: 400 });
  const bytes = Buffer.from(m[1], "base64");
  if (bytes.length > MAX_BYTES) return NextResponse.json({ error: "That picture is over 3 MB. Use a smaller one." }, { status: 413 });
  const ext = sniff(bytes);
  if (!ext) return NextResponse.json({ error: "That file isn't a real JPEG, PNG or WebP picture." }, { status: 400 });

  try {
    const done = await commitPhoto(c, scope, bytes, ext);
    return NextResponse.json({ ok: true, scope, ...done });
  } catch (e) {
    if (e instanceof GhError) { console.error("[github-upload]", e.step, e.status, e.body.slice(0, 300)); return NextResponse.json({ error: friendly(e) }, { status: 502 }); }
    console.error("[github-upload]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Something went wrong." }, { status: 500 });
  }
}
