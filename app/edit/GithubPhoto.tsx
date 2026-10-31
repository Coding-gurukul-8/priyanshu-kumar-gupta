"use client";

/* "Profile photo" tab: choose a picture, say whether it is for every theme or just one, type your password,
   and it is committed to GitHub (the picture and portfolio-data.json together) by /api/github-upload. */

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import { companies } from "@/lib/companies";
import type { CompanyId, ThemePhotos } from "@/lib/types";
import { C, Seg, btn, fileToDataUrl, input, kb } from "@/components/studio/studioUI";
import { ImageStudio } from "./ImageStudio";

type Status =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "error"; msg: string }
  | { kind: "done"; commitUrl: string; path: string; live: boolean };

const card = { padding: 16, borderRadius: 14, border: `1px solid ${C.border}`, background: C.card } as const;

export function GithubPhoto({ avatar, themePhotos, onCommitted }: {
  avatar: string | null;
  themePhotos: Partial<Record<CompanyId, ThemePhotos>>;
  onCommitted: (scope: "all" | CompanyId, path: string) => void;
}) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [scopeKind, setScopeKind] = useState<"all" | "one">("all");
  const [theme, setTheme] = useState<CompanyId>(companies[0].id);
  const [img, setImg] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [studio, setStudio] = useState(false);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [err, setErr] = useState("");
  const [badCurrent, setBadCurrent] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let off = false;
    fetch("/api/github-upload", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (!off) setConfigured(!!j.configured); }).catch(() => { if (!off) setConfigured(false); });
    return () => { off = true; if (poll.current) clearInterval(poll.current); };
  }, []);

  const scope: "all" | CompanyId = scopeKind === "all" ? "all" : theme;
  const themeName = companies.find((c) => c.id === theme)?.name ?? theme;
  const current = scope === "all" ? avatar : themePhotos[theme]?.main || null;

  async function take(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr("That file isn't an image."); return; }
    setErr("");
    try { setImg(await fileToDataUrl(f, 900, 0.86)); setStatus({ kind: "idle" }); } catch { setErr("Could not read that image."); }
  }

  function waitForDeploy(path: string) {
    if (poll.current) clearInterval(poll.current);
    let tries = 0;
    poll.current = setInterval(async () => {
      tries++;
      try {
        const r = await fetch(path, { method: "HEAD", cache: "no-store" });
        if (r.ok && (r.headers.get("content-type") || "").startsWith("image/")) {
          setStatus((s) => (s.kind === "done" ? { ...s, live: true } : s));
          if (poll.current) clearInterval(poll.current);
        }
      } catch { /* keep waiting */ }
      if (tries > 60 && poll.current) clearInterval(poll.current);
    }, 5000);
  }

  async function upload() {
    if (!img || !password) return;
    setStatus({ kind: "working" });
    try {
      const r = await fetch("/api/github-upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password, scope, image: img }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setStatus({ kind: "error", msg: j.error || `Upload failed (${r.status}).` }); return; }
      setPassword("");
      onCommitted(scope, j.path);
      setStatus({ kind: "done", commitUrl: j.commitUrl, path: j.path, live: false });
      waitForDeploy(j.path);
    } catch {
      setStatus({ kind: "error", msg: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  const working = status.kind === "working";
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 720 }}>
      <div>
        <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 4 }}>Profile photo → GitHub</h2>
        <p style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.6 }}>
          The picture is saved straight into your repository, together with <code>portfolio-data.json</code>, in one commit. Your host redeploys from that commit and the new photo goes live for everyone.
        </p>
      </div>

      {configured === false && (
        <div role="alert" style={{ ...card, borderColor: "rgba(251,191,36,.5)", background: "rgba(251,191,36,.07)", fontSize: 12.5, lineHeight: 1.65 }}>
          <b>GitHub upload isn&apos;t set up on this server yet.</b> Add these environment variables on your host (Vercel → Settings → Environment Variables) and redeploy; <code>.env.example</code> in the project explains each one:
          <ul style={{ margin: "6px 0 0 18px" }}>
            <li><code>EDITOR_PASSWORD</code>: the password you will type here</li>
            <li><code>GITHUB_TOKEN</code>: a fine-grained token with <i>Contents: Read and write</i> on this one repo</li>
            <li><code>GITHUB_REPO</code>: <code>your-username/your-repo</code></li>
          </ul>
        </div>
      )}

      <section style={card}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted, marginBottom: 8 }}>1 · Where should it show?</div>
        <Seg v={scopeKind} set={setScopeKind} options={[["all", "Every theme"], ["one", "Only one theme"]]} />
        {scopeKind === "one" && (
          <select aria-label="Theme" value={theme} onChange={(e) => setTheme(e.target.value as CompanyId)} style={{ ...input, marginTop: 10 }}>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        <p style={{ fontSize: 12, color: C.muted, marginTop: 10, lineHeight: 1.55 }}>
          {scopeKind === "all"
            ? "This becomes your main photo. Every theme uses it, except a theme that has its own photo."
            : `Only the ${themeName} site gets this photo. The other themes keep theirs.`}
          {" "}Current: {current && badCurrent !== current ? (/* eslint-disable-next-line @next/next/no-img-element */
            <img src={current} alt="" onError={() => setBadCurrent(current)} style={{ width: 22, height: 22, objectFit: "cover", borderRadius: 6, verticalAlign: "middle", marginLeft: 4 }} />
          ) : current ? <i>saved to GitHub, not live yet (waiting for the redeploy)</i>
          : <i>none{scopeKind === "one" ? " (uses the main photo)" : ""}</i>}
        </p>
      </section>

      <section style={card}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted, marginBottom: 8 }}>2 · Choose the picture</div>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
          {img ? /* eslint-disable-next-line @next/next/no-img-element */
            <img src={img} alt="Chosen profile picture" style={{ width: 110, height: 110, objectFit: "cover", borderRadius: 16, border: `1px solid ${C.border}` }} />
            : <div style={{ width: 110, height: 110, borderRadius: 16, border: `1px dashed ${C.border}`, display: "grid", placeItems: "center", color: C.muted, fontSize: 11 }}>No picture yet</div>}
          <div style={{ flex: 1, minWidth: 220 }}>
            <div
              onDragOver={(e: DragEvent) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={(e: DragEvent) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files?.[0]); }}
              onClick={() => fileRef.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileRef.current?.click(); }}
              style={{ border: `1.5px dashed ${drag ? C.accent : "rgba(255,255,255,.18)"}`, borderRadius: 12, padding: "18px 12px", textAlign: "center", cursor: "pointer", fontSize: 12.5, color: C.muted }}>
              {img ? <>Ready · ~{kb(img)} KB. <b style={{ color: "#e2e8f0" }}>Click or drop to change</b></> : <><b style={{ color: "#e2e8f0" }}>Click to choose</b> or drop a picture here</>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e: ChangeEvent<HTMLInputElement>) => { take(e.target.files?.[0]); e.target.value = ""; }} />
            {img && <button type="button" style={btn("ghost", { marginTop: 8 })} onClick={() => setStudio(true)}>🎨 Crop, zoom, filters</button>}
            {err && <p style={{ fontSize: 12, color: C.danger, marginTop: 6 }}>{err}</p>}
          </div>
        </div>
      </section>

      <section style={card}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted, marginBottom: 8 }}>3 · Password, then commit</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input type="password" autoComplete="off" aria-label="Upload password" placeholder="Upload password" value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") upload(); }} style={{ ...input, flex: 1, minWidth: 200 }} />
          <button type="button" onClick={upload} disabled={!img || !password || working || configured === false}
            style={btn("primary", { padding: "10px 18px", opacity: !img || !password || working || configured === false ? 0.5 : 1 })}>
            {working ? "Committing…" : "⬆ Upload & commit to GitHub"}
          </button>
        </div>
        <p style={{ fontSize: 11.5, color: C.muted, marginTop: 8, lineHeight: 1.55 }}>
          This will commit to {scope === "all" ? "set the main photo for every theme" : `set the ${themeName} photo`}. The password is checked on the server and is never saved in the browser.
        </p>

        <div aria-live="polite">
          {status.kind === "error" && <p role="alert" style={{ marginTop: 10, fontSize: 13, color: C.danger, fontWeight: 700 }}>{status.msg}</p>}
          {status.kind === "done" && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: "rgba(52,211,153,.09)", border: "1px solid rgba(52,211,153,.35)", fontSize: 13, lineHeight: 1.6 }}>
              <b style={{ color: C.ok }}>✓ Committed to GitHub.</b>{" "}
              <a href={status.commitUrl} target="_blank" rel="noreferrer" style={{ color: "#c7d2fe" }}>View the commit ↗</a><br />
              {status.live
                ? <span>The new photo is live on this site.</span>
                : <span style={{ color: C.muted }}>Your host is redeploying; the photo goes live in about a minute. This page checks for you.</span>}
            </div>
          )}
        </div>
      </section>

      {studio && img && <ImageStudio src={img} maxSide={900} onClose={() => setStudio(false)} onApply={(d) => { setImg(d); setStudio(false); }} />}
    </div>
  );
}
