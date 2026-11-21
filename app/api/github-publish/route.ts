/* Publishes edited sections of the portfolio to GitHub from the editor (Publish tab).

   Two steps, both POST and both need the editor password:
   1. { action: "blob",   password, image: "data:image/…;base64,…" }   one call per new picture (stored as a Git blob, no commit yet)
   2. { action: "commit", password, parts: { <group id>: value, … }, files: [{ name, sha }, …] }
      ONE commit holding the chosen sections inside public/portfolio-data.json (everything else in that file is kept as it is on
      GitHub) plus the pictures from step 1 at public/uploads/<name>.

   Secrets stay on the server as environment variables (see .env.example). Your host redeploys from the commit. */

import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { GhError, checkPassword, config, friendly, gh, missingConfig, preflight, sniff, type Cfg } from "@/lib/githubServer";
import { GROUPS, GroupId, applyGroup, isObj, validPart } from "@/lib/publishGroups";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 3 * 1024 * 1024; // one picture per request keeps each request under the host's ~4.5 MB body limit
const MAX_JSON = 1_500_000; // the sections themselves, pictures already taken out
const MAX_FILES = 80;

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function GET() {
  const missing = missingConfig(config());
  return NextResponse.json({ configured: missing.length === 0, missing });
}

async function blob(c: Cfg, body: Record<string, unknown>) {
  const m = typeof body.image === "string" ? body.image.match(/^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/) : null;
  if (!m) return bad("That isn't a JPEG, PNG or WebP picture.");
  const bytes = Buffer.from(m[1], "base64");
  if (bytes.length > MAX_BYTES) return bad("A picture is over 3 MB. Use a smaller one.", 413);
  const ext = sniff(bytes);
  if (!ext) return bad("A file isn't a real JPEG, PNG or WebP picture.");

  const name = `${createHash("sha256").update(bytes).digest("hex").slice(0, 16)}.${ext}`; // same picture → same name, never stored twice
  const made = await (await gh(c, `/repos/${c.repo}/git/blobs`, "upload the picture", { method: "POST", body: { content: bytes.toString("base64"), encoding: "base64" } })).json();
  return NextResponse.json({ ok: true, name, sha: made.sha as string, path: `/uploads/${name}` });
}

async function commit(c: Cfg, body: Record<string, unknown>) {
  if (!isObj(body.parts)) return bad("Nothing to publish.");
  const parts = body.parts;
  const ids = Object.keys(parts);
  if (!ids.length) return bad("Pick at least one section.");
  for (const id of ids) {
    if (!GROUPS.some((g) => g.id === id)) return bad("Unknown section.");
    if (!validPart(id as GroupId, parts[id])) return bad(`The “${id}” section has the wrong shape.`);
  }
  const text = JSON.stringify(parts);
  if (text.length > MAX_JSON) return bad("That is too much data for one publish. Publish fewer sections at a time.", 413);
  if (/data:image\//i.test(text)) return bad("A picture wasn't uploaded first (only JPEG, PNG and WebP are supported). Re-save that picture as one of those and try again.");

  const files: { name: string; sha: string }[] = [];
  if (body.files !== undefined) {
    if (!Array.isArray(body.files) || body.files.length > MAX_FILES) return bad("Too many pictures for one publish.");
    for (const f of body.files) {
      if (!isObj(f) || typeof f.name !== "string" || typeof f.sha !== "string" || !/^[a-f0-9]{16}\.(jpg|png|webp)$/.test(f.name) || !/^[a-f0-9]{40}$/.test(f.sha)) return bad("Bad picture list.");
      files.push({ name: f.name, sha: f.sha });
    }
  }

  const prefix = c.dir ? `${c.dir}/` : "";
  const jsonPath = `${prefix}public/portfolio-data.json`;
  const base = `/repos/${c.repo}`;
  const labels = ids.map((id) => GROUPS.find((g) => g.id === id)!.label);

  for (let attempt = 0; attempt < 2; attempt++) {
    const ref = await (await gh(c, `${base}/git/ref/heads/${encodeURI(c.branch)}`, "find the branch")).json();
    const head: string = ref.object.sha;
    const headCommit = await (await gh(c, `${base}/git/commits/${head}`, "read the latest commit")).json();

    const rawJson = await (await gh(c, `${base}/contents/${encodeURI(jsonPath)}?ref=${encodeURIComponent(head)}`, "read data", { raw: true })).text();
    let data: Record<string, unknown>;
    try { data = JSON.parse(rawJson); } catch { throw new Error("portfolio-data.json in the repo isn't valid JSON, so I left it alone."); }
    if (!isObj(data)) throw new Error("portfolio-data.json in the repo isn't a JSON object, so I left it alone.");
    ids.forEach((id) => applyGroup(data, id as GroupId, parts[id]));

    const jsonBlob = await (await gh(c, `${base}/git/blobs`, "upload the data file", { method: "POST", body: { content: JSON.stringify(data, null, 2) + "\n", encoding: "utf-8" } })).json();
    const tree = await (await gh(c, `${base}/git/trees`, "build the commit", {
      method: "POST",
      body: { base_tree: headCommit.tree.sha, tree: [
        ...files.map((f) => ({ path: `${prefix}public/uploads/${f.name}`, mode: "100644", type: "blob", sha: f.sha })),
        { path: jsonPath, mode: "100644", type: "blob", sha: jsonBlob.sha },
      ] },
    })).json();
    const made = await (await gh(c, `${base}/git/commits`, "create the commit", {
      method: "POST", body: { message: `Update portfolio: ${labels.join(", ")}${files.length ? ` (+${files.length} picture${files.length > 1 ? "s" : ""})` : ""} via portfolio editor`, tree: tree.sha, parents: [head] },
    })).json();
    try {
      await gh(c, `${base}/git/refs/heads/${encodeURI(c.branch)}`, "move branch", { method: "PATCH", body: { sha: made.sha, force: false } });
    } catch (e) {
      if (e instanceof GhError && e.status === 422 && attempt === 0) continue; // someone pushed meanwhile: redo on top of it
      throw e;
    }
    return NextResponse.json({ ok: true, groups: ids, pictures: files.length, commit: made.sha as string, commitUrl: (made.html_url as string) || `https://github.com/${c.repo}/commit/${made.sha}` });
  }
  throw new Error("unreachable");
}

export async function POST(req: Request) {
  const c = config();
  const pre = preflight(req, c);
  if (pre) return pre;

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return bad("Bad request."); }
  if (!isObj(body)) return bad("Bad request.");

  const wrong = await checkPassword(req, c, body.password);
  if (wrong) return wrong;

  try {
    if (body.action === "blob") return await blob(c, body);
    if (body.action === "commit") return await commit(c, body);
    return bad("Unknown action.");
  } catch (e) {
    if (e instanceof GhError) { console.error("[github-publish]", e.step, e.status, e.body.slice(0, 300)); return NextResponse.json({ error: friendly(e) }, { status: 502 }); }
    console.error("[github-publish]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Something went wrong." }, { status: 500 });
  }
}
