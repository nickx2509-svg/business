const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
const APP = () => (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
const INK = "#2A2A2A", BLUE = "#459FF1", MUTED = "#6B6B6B", LINE = "#E6E6E6";
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";

function shell(o: { preheader: string; title: string; body: string; cta?: { label: string; href: string }; foot: string }) {
  const logo = `${APP()}/email/argus-logo.png`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(o.title)}</title></head>
<body style="margin:0;padding:0;background:#F5F5F2;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F5F2;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#FFFFFF;border:1px solid ${LINE};border-radius:16px;">
<tr><td style="padding:32px 40px 0 40px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:10px;"><img src="${logo}" width="32" height="32" alt="" style="display:block;border:0;"></td>
<td style="font-family:${SERIF};font-size:24px;font-weight:bold;letter-spacing:1px;color:${INK};">ARGUS</td></tr></table></td></tr>
<tr><td style="padding:28px 40px 8px 40px;font-family:${SERIF};font-size:30px;line-height:38px;font-weight:bold;color:${INK};">${o.title}</td></tr>
<tr><td style="padding:8px 40px 0 40px;font-family:${SANS};font-size:16px;line-height:26px;color:#3A3A3A;">${o.body}</td></tr>
${o.cta ? `<tr><td style="padding:28px 40px 8px 40px;"><a href="${esc(o.cta.href)}" style="display:inline-block;background:${INK};color:#FFFFFF;font-family:${SANS};font-size:16px;font-weight:bold;text-decoration:none;padding:14px 28px;border-radius:10px;">${esc(o.cta.label)}</a></td></tr>
<tr><td style="padding:12px 40px 0 40px;font-family:${SANS};font-size:13px;line-height:20px;color:${MUTED};">Button not working? Copy this link into your browser:<br><a href="${esc(o.cta.href)}" style="color:${BLUE};word-break:break-all;">${esc(o.cta.href)}</a></td></tr>` : ""}
<tr><td style="padding:32px 40px 32px 40px;"><div style="border-top:1px solid ${LINE};padding-top:20px;font-family:${SANS};font-size:13px;line-height:20px;color:${MUTED};">${o.foot}</div></td></tr>
</table></td></tr></table></body></html>`;
}

const ROLE_LINE: Record<string, string> = {
  ADMIN: "an <b>Admin</b>, with full control of the company",
  MANAGER: "a <b>Manager</b>, who leads teams and approves work",
  EMPLOYEE: "an <b>Employee</b>, who does the work and shows the proof",
};

export function inviteEmail(o: { inviter: string; company: string; role: string; link: string; days: number }) {
  const inv = esc(o.inviter), co = esc(o.company);
  return {
    subject: `${o.inviter} invited you to ${o.company} on ARGUS`,
    html: shell({
      preheader: `${o.inviter} invited you to join ${o.company}.`,
      title: `Join ${co} on ARGUS`,
      body: `<b>${inv}</b> invited you to join <b>${co}</b> as ${ROLE_LINE[o.role] ?? "a member"}.<br><br>ARGUS is where your team assigns work, shows proof and gets it approved.`,
      cta: { label: "Accept invitation", href: o.link },
      foot: `This invitation expires in ${o.days} days and can be used once. If you were not expecting it, you can ignore this email.`,
    }),
    text: `${o.inviter} invited you to join ${o.company} on ARGUS as ${o.role.toLowerCase()}.\n\nAccept: ${o.link}\n\nThe link expires in ${o.days} days and works once.`,
  };
}

export function codeEmail(o: { code: string; minutes: number; purpose: string }) {
  return {
    subject: `Your ARGUS code is ${o.code}`,
    html: shell({
      preheader: `Your code is ${o.code}. It expires in ${o.minutes} minutes.`,
      title: esc(o.purpose),
      body: `Enter this code to continue:<br><br><span style="display:inline-block;font-family:${SERIF};font-size:38px;font-weight:bold;letter-spacing:10px;color:${INK};background:#F5F5F2;padding:14px 22px;border-radius:10px;">${esc(o.code)}</span>`,
      foot: `The code expires in ${o.minutes} minutes and works once. ARGUS will never ask you for it by phone or chat. If you did not request it, you can ignore this email.`,
    }),
    text: `${o.purpose}\n\nYour code: ${o.code}\nIt expires in ${o.minutes} minutes. If you did not request it, ignore this email.`,
  };
}