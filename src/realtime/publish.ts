/* Fire and forget. A failure is logged and never loses a message,
   because the message is already saved and clients refetch on reconnect. */
export async function publish(userIds: string[], event: string, data: unknown) {
  const url = process.env.REALTIME_URL;
  const secret = process.env.REALTIME_INTERNAL_SECRET;
  if (!url || !secret || userIds.length === 0) return;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 2500);
  try {
    await fetch(`${url.replace(/\/$/, "")}/internal/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-internal-secret": secret },
      body: JSON.stringify({ rooms: userIds.map((u) => `user:${u}`), event, data }),
      signal: ctl.signal,
    });
  } catch (e) {
    console.warn("[realtime] publish failed:", e instanceof Error ? e.message : "unknown");
  } finally {
    clearTimeout(t);
  }
}