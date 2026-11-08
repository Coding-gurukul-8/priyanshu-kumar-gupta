/* Commits a profile picture to GitHub from the editor.

   POST { password, scope: "all" | <theme id>, image: "data:image/…;base64,…" }
   One commit contains BOTH the picture (public/profile/…) and the updated public/portfolio-data.json
   (profile.avatarSrc for "all", profile.themePhotos[theme].main for one theme).

   Everything secret stays on the server, set as environment variables (see .env.example):
   EDITOR_PASSWORD, GITHUB_TOKEN, GITHUB_REPO, optional GITHUB_BRANCH, GITHUB_APP_DIR, GITHUB_API_URL. */

import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { companies } from "@/lib/companies";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 3 * 1024 * 1024; // keeps the request under the host's ~4.5 MB body limit
const THEME_IDS = companies.map((c) => c.id as string);

function config() {
  return {
    password: process.env.EDITOR_PASSWORD || "",
    token: process.env.GITHUB_TOKEN || "",
    repo: (process.env.GITHUB_REPO || "").trim(),
    branch: (process.env.GITHUB_BRANCH || "main").trim(),
    dir: (process.env.GITHUB_APP_DIR || "").replace(/^\/+|\/+$/g, ""),
    api: (process.env.GITHUB_API_URL || "https://api.github.com").replace(/\/+$/, ""),
  };
}
const ready = (c: ReturnType<typeof config>) => !!(c.password && c.token && /^[\w.-]+\/[\w.-]+$/.test(c.repo));

/* ── wrong-password lockout (best effort: each serverless instance keeps its own count) ── */
const fails = new Map<string, { n: number; until: number }>();
const LIMIT = 5;
const LOCK_MS = 15 * 60 * 1000;
const who = (req: Request) => (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";

const sha = (s: string) => createHash("sha256").update(s).digest();
const samePassword = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

class GhError extends Error {
  constructor(public status: number, public body: string, public step: string) { super(`${step}: ${status}`); }
}

async function gh(c: ReturnType<typeof config>, path: string, step: string, init: { method?: string; body?: unknown; raw?: boolean } = {}) {
  const r = await fetch(`${c.api}${path}`, {
    method: init.method || "GET",
    headers: {
      Authorization: `Bearer ${c.token}`,
      Accept: init.raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "portfolio-editor",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (!r.ok) throw new GhError(r.status, await r.text().catch(() => ""), step);
  return r;
}

function friendly(e: GhError): string {
  if (e.status === 401) return "GitHub rejected the token (wrong, or expired). Make a new one and update GITHUB_TOKEN.";
  if (e.status === 403) return "The token isn't allowed to do that. Give it “Contents: Read and write” on this repository.";
  if (e.status === 404 && e.step === "read data") return "public/portfolio-data.json wasn't found in the repo. If your project sits in a sub-folder, set GITHUB_APP_DIR.";
  if (e.status === 404) return "GitHub can't find that repository or branch (or the token can't see it). Check GITHUB_REPO and GITHUB_BRANCH.";
  if (e.status === 422 && e.step === "move branch") return "The repository changed while uploading. Try once more.";
  return `GitHub said no (${e.status}) while trying to ${e.step}.`;
}

/** Image type from the first bytes, not from what the browser claims. */
function sniff(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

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
  const c = config();
  const missing = [
    !c.password && "EDITOR_PASSWORD",
    !c.token && "GITHUB_TOKEN",
    !/^[\w.-]+\/[\w.-]+$/.test(c.repo) && "GITHUB_REPO (empty, or not in owner/name form)",
  ].filter(Boolean);
  return NextResponse.json({ configured: missing.length === 0, missing });
}

export async function POST(req: Request) {
  const c = config();
  if (!ready(c)) return NextResponse.json({ error: "GitHub upload isn't set up on this server yet. Add the environment variables listed in .env.example." }, { status: 503 });

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) { try { if (new URL(origin).host !== host) return NextResponse.json({ error: "Not allowed." }, { status: 403 }); } catch { return NextResponse.json({ error: "Not allowed." }, { status: 403 }); } }

  const key = who(req);
  const f = fails.get(key);
  if (f && f.n >= LIMIT && Date.now() < f.until) {
    return NextResponse.json({ error: `Too many wrong passwords. Try again in ${Math.ceil((f.until - Date.now()) / 60000)} min.` }, { status: 429 });
  }

  let body: { password?: unknown; scope?: unknown; image?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }

  if (typeof body.password !== "string" || !samePassword(body.password, c.password)) {
    const n = (f && Date.now() < f.until ? f.n : 0) + 1;
    fails.set(key, { n, until: Date.now() + LOCK_MS });
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  fails.delete(key);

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
