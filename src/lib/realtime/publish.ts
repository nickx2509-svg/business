let warned = false;

export async function publish(userIds: unknown[], event: string, payload: unknown = {}) {
  const url = process.env.REALTIME_URL, secret = process.env.REALTIME_INTERNAL_SECRET;
  const ids = Array.from(new Set(userIds.filter(Boolean).map(String)));
  if (!ids.length) return;
  if (!url || !secret) { if (!warned) { warned = true; console.warn("[realtime] REALTIME_URL or REALTIME_INTERNAL_SECRET is missing. Live updates are off."); } return; }
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 2000);
  try {
    const r = await fetch(`${url.replace(/\/$/, "")}/internal/publish`, { method: "POST", headers: { "Content-Type": "application/json", "x-internal-secret": secret }, body: JSON.stringify({ userIds: ids, event, payload }), signal: ctl.signal });
    if (!r.ok) console.warn(`[realtime] publish ${event} answered ${r.status}. Check that both secrets match.`);
  } catch { console.warn(`[realtime] could not reach ${url}. Is the realtime server running?`); }
  finally { clearTimeout(t); }
}