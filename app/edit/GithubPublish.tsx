"use client";

/* Publish tab → "Publish to GitHub". Tick the sections you want live (changed ones are pre-ticked), type your editor password,
   and press the button: new pictures are uploaded one by one, then ONE commit puts the sections into public/portfolio-data.json.
   Your host redeploys from that commit. The password is checked on the server and never saved in the browser. */

import { useEffect, useMemo, useRef, useState } from "react";
import type { PortfolioData } from "@/lib/types";
import { loadPublished } from "@/lib/portfolioStore";
import { GROUPS, GroupId, changedGroups, collectDataUrls, groupValue, replaceDataUrls, stable } from "@/lib/publishGroups";
import { C, btn, input } from "@/components/studio/studioUI";

type Parts = Partial<Record<GroupId, unknown>>;
type Status =
  | { kind: "idle" }
  | { kind: "working"; step: string }
  | { kind: "error"; msg: string }
  | { kind: "done"; commitUrl: string; groups: string[]; pictures: number; live: boolean };

const card = { padding: 16, borderRadius: 14, border: `1px solid ${C.border}`, background: C.card } as const;
const label = { fontSize: 12, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: C.muted, marginBottom: 8 } as const;

export function GithubPublish({ data, onCommitted }: { data: PortfolioData; onCommitted: (parts: Parts) => void }) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [published, setPublished] = useState<PortfolioData | null>(null);
  const [sel, setSel] = useState<Set<GroupId>>(new Set());
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const seeded = useRef(false);
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let off = false;
    fetch("/api/github-publish", { cache: "no-store" }).then((r) => r.json()).then((j) => { if (!off) setConfigured(!!j.configured); }).catch(() => { if (!off) setConfigured(false); });
    loadPublished().then((p) => { if (!off) setPublished(p); });
    return () => { off = true; if (poll.current) clearInterval(poll.current); };
  }, []);

  const changed = useMemo(() => (published ? changedGroups(data, published) : []), [data, published]);

  // first time we know what changed, tick exactly those
  useEffect(() => {
    if (published && !seeded.current) { seeded.current = true; setSel(new Set(changed)); }
  }, [published, changed]);

  const chosen = GROUPS.map((g) => g.id).filter((id) => sel.has(id));
  const pictures = useMemo(() => {
    const parts: Parts = {};
    chosen.forEach((id) => { parts[id] = groupValue(data, id); });
    const urls = [...collectDataUrls(parts)];
    return { n: urls.length, kb: Math.round(urls.reduce((s, u) => s + (u.length * 3) / 4, 0) / 1024) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, sel]);

  const toggle = (id: GroupId) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  async function call(body: Record<string, unknown>) {
    let r: Response;
    try { r = await fetch("/api/github-publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password, ...body }) }); }
    catch { throw new Error("Couldn't reach the server. Check your connection and try again."); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || `Publish failed (${r.status}).`);
    return j;
  }

  function waitForDeploy(committed: Parts) {
    if (poll.current) clearInterval(poll.current);
    let tries = 0;
    poll.current = setInterval(async () => {
      tries++;
      try {
        const pub = await loadPublished();
        const same = (Object.keys(committed) as GroupId[]).every((id) => stable(groupValue(pub, id)) === stable(committed[id]));
        if (same) { setPublished(pub); setStatus((s) => (s.kind === "done" ? { ...s, live: true } : s)); if (poll.current) clearInterval(poll.current); }
      } catch { /* keep waiting */ }
      if (tries > 60 && poll.current) clearInterval(poll.current);
    }, 5000);
  }

  async function publish() {
    if (!chosen.length || !password) return;
    setStatus({ kind: "working", step: "Getting ready…" });
    try {
      const parts: Parts = {};
      chosen.forEach((id) => { parts[id] = groupValue(data, id); });

      const urls = [...collectDataUrls(parts)];
      const paths = new Map<string, string>();
      const files = new Map<string, string>();
      for (let i = 0; i < urls.length; i++) {
        setStatus({ kind: "working", step: `Uploading picture ${i + 1} of ${urls.length}…` });
        const r = await call({ action: "blob", image: urls[i] });
        paths.set(urls[i], r.path);
        files.set(r.name, r.sha);
      }

      setStatus({ kind: "working", step: "Committing to GitHub…" });
      const clean = replaceDataUrls(parts, paths);
      const r = await call({ action: "commit", parts: clean, files: [...files].map(([name, sha]) => ({ name, sha })) });

      setPassword("");
      onCommitted(clean);
      setSel(new Set());
      setStatus({ kind: "done", commitUrl: r.commitUrl, groups: chosen.map((id) => GROUPS.find((g) => g.id === id)!.label), pictures: r.pictures, live: false });
      waitForDeploy(clean);
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? e.message : "Something went wrong." });
    }
  }

  const working = status.kind === "working";
  const blocked = !chosen.length || !password || working || configured === false;
  return (
    <div style={{ display: "grid", gap: 14, marginBottom: 26 }}>
      <div>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>Publish to GitHub</h3>
        <p style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.6 }}>
          Sends your edits straight into the repository in one commit, so your host redeploys and visitors see them. No downloading, no copying files.
        </p>
      </div>

      {configured === false && (
        <div role="alert" style={{ ...card, borderColor: "rgba(251,191,36,.5)", background: "rgba(251,191,36,.07)", fontSize: 12.5, lineHeight: 1.65 }}>
          <b>GitHub publishing isn&apos;t set up on this server yet.</b> Add these environment variables on your host and redeploy (<code>.env.example</code> explains each):
          <ul style={{ margin: "6px 0 0 18px" }}>
            <li><code>EDITOR_PASSWORD</code>: the password you type below</li>
            <li><code>GITHUB_TOKEN</code>: fine-grained token with <i>Contents: Read and write</i> on this one repo</li>
            <li><code>GITHUB_REPO</code>: <code>your-username/your-repo</code></li>
          </ul>
        </div>
      )}

      <section style={card}>
        <div style={label}>1 · Which sections go live?</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          <button type="button" style={btn("soft")} onClick={() => setSel(new Set(changed))} disabled={!published}>Only what I changed ({changed.length})</button>
          <button type="button" style={btn("ghost")} onClick={() => setSel(new Set(GROUPS.map((g) => g.id)))}>Everything</button>
          <button type="button" style={btn("ghost")} onClick={() => setSel(new Set())}>None</button>
        </div>
        <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
          {GROUPS.map((g) => {
            const on = sel.has(g.id);
            const isChanged = changed.includes(g.id);
            return (
              <label key={g.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "9px 11px", borderRadius: 10, cursor: "pointer", border: `1px solid ${on ? C.accent : C.border}`, background: on ? "rgba(124,131,255,.10)" : "transparent" }}>
                <input type="checkbox" checked={on} onChange={() => toggle(g.id)} style={{ marginTop: 3 }} />
                <span style={{ fontSize: 13, lineHeight: 1.4 }}>
                  <b>{g.label}</b>{" "}
                  {published && (isChanged
                    ? <span style={{ fontSize: 10.5, fontWeight: 800, color: C.ok }}>● changed</span>
                    : <span style={{ fontSize: 10.5, color: C.muted }}>same as live</span>)}
                  <br /><span style={{ fontSize: 11.5, color: C.muted }}>{g.hint}</span>
                </span>
              </label>
            );
          })}
        </div>
        <p style={{ fontSize: 12, color: C.muted, marginTop: 10, lineHeight: 1.55 }}>
          {chosen.length === 0 ? "Nothing ticked yet." : `${chosen.length} section${chosen.length > 1 ? "s" : ""} will be committed.`}
          {pictures.n > 0 && <> {pictures.n} new picture{pictures.n > 1 ? "s" : ""} (~{pictures.kb} KB) will be saved into <code>public/uploads</code>.</>}
          {" "}Sections you don&apos;t tick stay exactly as they are on GitHub.
        </p>
      </section>

      <section style={card}>
        <div style={label}>2 · Password, then publish</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input type="password" autoComplete="off" aria-label="Editor password" placeholder="Editor password" value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !blocked) void publish(); }} style={{ ...input, flex: 1, minWidth: 200 }} />
          <button type="button" onClick={() => void publish()} disabled={blocked} style={btn("primary", { padding: "10px 18px", opacity: blocked ? 0.5 : 1 })}>
            {working ? "Publishing…" : "⬆ Publish to GitHub"}
          </button>
        </div>
        <p style={{ fontSize: 11.5, color: C.muted, marginTop: 8, lineHeight: 1.55 }}>
          This is the <code>EDITOR_PASSWORD</code> you set on your host, not your GitHub account password. It is checked on the server and never kept in the browser.
        </p>

        <div aria-live="polite">
          {status.kind === "working" && <p style={{ marginTop: 10, fontSize: 13, color: C.muted }}>{status.step}</p>}
          {status.kind === "error" && <p role="alert" style={{ marginTop: 10, fontSize: 13, color: C.danger, fontWeight: 700 }}>{status.msg}</p>}
          {status.kind === "done" && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: "rgba(52,211,153,.09)", border: "1px solid rgba(52,211,153,.35)", fontSize: 13, lineHeight: 1.6 }}>
              <b style={{ color: C.ok }}>✓ Committed to GitHub:</b> {status.groups.join(", ")}{status.pictures ? ` (+${status.pictures} picture${status.pictures > 1 ? "s" : ""})` : ""}.{" "}
              <a href={status.commitUrl} target="_blank" rel="noreferrer" style={{ color: "#c7d2fe" }}>View the commit ↗</a><br />
              {status.live
                ? <span>It is live on this site now.</span>
                : <span style={{ color: C.muted }}>Your host is redeploying; this goes live in about a minute (this page checks for you). New pictures may look broken in the preview until then.</span>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
