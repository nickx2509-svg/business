/* Asks the realtime server who is connected right now. null means it could not answer. */
export async function onlineFromSocket(b: { userIds?: string[]; cid?: string }): Promise<string[] | null> {
  const url = process.env.REALTIME_URL, secret = process.env.REALTIME_INTERNAL_SECRET;
  if (!url || !secret) return null;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 1500);
  try {
    const r = await fetch(`${url.replace(/\/$/, "")}/internal/online`, { method: "POST", headers: { "Content-Type": "application/json", "x-internal-secret": secret }, body: JSON.stringify(b), signal: ctl.signal });
    if (!r.ok) return null;
    return ((await r.json()) as { online: string[] }).online;
  } catch { return null; } finally { clearTimeout(t); }
}