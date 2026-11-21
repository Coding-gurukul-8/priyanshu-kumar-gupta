/* Server-only helpers shared by the GitHub routes (/api/github-upload and /api/github-publish).
   Everything secret comes from environment variables (see .env.example): EDITOR_PASSWORD, GITHUB_TOKEN, GITHUB_REPO,
   optional GITHUB_BRANCH, GITHUB_APP_DIR, GITHUB_API_URL. */

import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

export function config() {
  return {
    password: process.env.EDITOR_PASSWORD || "",
    token: process.env.GITHUB_TOKEN || "",
    repo: (process.env.GITHUB_REPO || "").trim(),
    branch: (process.env.GITHUB_BRANCH || "main").trim(),
    dir: (process.env.GITHUB_APP_DIR || "").replace(/^\/+|\/+$/g, ""),
    api: (process.env.GITHUB_API_URL || "https://api.github.com").replace(/\/+$/, ""),
  };
}
export type Cfg = ReturnType<typeof config>;
export const ready = (c: Cfg) => !!(c.password && c.token && /^[\w.-]+\/[\w.-]+$/.test(c.repo));

export function missingConfig(c: Cfg) {
  return [
    !c.password && "EDITOR_PASSWORD",
    !c.token && "GITHUB_TOKEN",
    !/^[\w.-]+\/[\w.-]+$/.test(c.repo) && "GITHUB_REPO (empty, or not in owner/name form)",
  ].filter(Boolean) as string[];
}

/* ── wrong-password lockout (best effort: each serverless instance keeps its own count) ── */
const fails = new Map<string, { n: number; until: number }>();
const LIMIT = 5;
const LOCK_MS = 15 * 60 * 1000;
const who = (req: Request) => (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";

const sha = (s: string) => createHash("sha256").update(s).digest();
const samePassword = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

/** Not set up / foreign origin / locked out. Returns a response to send, or null to carry on. */
export function preflight(req: Request, c: Cfg): NextResponse | null {
  if (!ready(c)) return NextResponse.json({ error: "GitHub upload isn't set up on this server yet. Add the environment variables listed in .env.example." }, { status: 503 });

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return NextResponse.json({ error: "Not allowed." }, { status: 403 }); }
    catch { return NextResponse.json({ error: "Not allowed." }, { status: 403 }); }
  }

  const f = fails.get(who(req));
  if (f && f.n >= LIMIT && Date.now() < f.until) {
    return NextResponse.json({ error: `Too many wrong passwords. Try again in ${Math.ceil((f.until - Date.now()) / 60000)} min.` }, { status: 429 });
  }
  return null;
}

/** Wrong password → response to send (and a strike); right password → null. */
export async function checkPassword(req: Request, c: Cfg, password: unknown): Promise<NextResponse | null> {
  const key = who(req);
  const f = fails.get(key);
  if (typeof password !== "string" || !samePassword(password, c.password)) {
    const n = (f && Date.now() < f.until ? f.n : 0) + 1;
    fails.set(key, { n, until: Date.now() + LOCK_MS });
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  fails.delete(key);
  return null;
}

export class GhError extends Error {
  constructor(public status: number, public body: string, public step: string) { super(`${step}: ${status}`); }
}

export async function gh(c: Cfg, path: string, step: string, init: { method?: string; body?: unknown; raw?: boolean } = {}) {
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

export function friendly(e: GhError): string {
  if (e.status === 401) return "GitHub rejected the token (wrong, or expired). Make a new one and update GITHUB_TOKEN.";
  if (e.status === 403) return "The token isn't allowed to do that. Give it “Contents: Read and write” on this repository.";
  if (e.status === 404 && e.step === "read data") return "public/portfolio-data.json wasn't found in the repo. If your project sits in a sub-folder, set GITHUB_APP_DIR.";
  if (e.status === 404) return "GitHub can't find that repository or branch (or the token can't see it). Check GITHUB_REPO and GITHUB_BRANCH.";
  if (e.status === 422 && e.step === "move branch") return "The repository changed while uploading. Try once more.";
  return `GitHub said no (${e.status}) while trying to ${e.step}.`;
}

/** Image type from the first bytes, not from what the browser claims. */
export function sniff(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}
