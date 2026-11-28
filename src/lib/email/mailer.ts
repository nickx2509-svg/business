export type MailResult = { ok: boolean; id?: string; error?: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

export async function sendMail(o: { to: string; subject: string; html: string; text: string; key?: string }): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "ARGUS <onboarding@resend.dev>";
  const redirect = (process.env.EMAIL_REDIRECT_TO || "").trim();

  let { to, subject, html, text } = o;
  if (redirect && redirect.toLowerCase() !== o.to.toLowerCase()) {
    // test mode: everything goes to one inbox, and says who it was meant for
    const note = `Test mode. This message was meant for ${o.to}.`;
    to = redirect;
    subject = `[for ${o.to}] ${o.subject}`;
    text = `${note}\n\n${text}`;
    html = html.replace(/<body[^>]*>/i, (m) => `${m}<div style="background:#FFF4DC;color:#7A5200;font-family:Arial,sans-serif;font-size:13px;padding:10px 16px;text-align:center;">${esc(note)}</div>`);
  }

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") return { ok: false, error: "Email is not configured." };
    console.log(`\n[email:dev] to ${to}\n${subject}\n${text}\n`);
    return { ok: true, id: "dev" };
  }

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10_000);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...(o.key ? { "Idempotency-Key": o.key } : {}) },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
      signal: ctl.signal,
    });
    const j = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) { console.error("[email] resend error", res.status, j.message); return { ok: false, error: j.message || "The email could not be sent." }; }
    return { ok: true, id: j.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error && e.name === "AbortError" ? "The email service took too long." : "Could not reach the email service." };
  } finally { clearTimeout(timer); }
}