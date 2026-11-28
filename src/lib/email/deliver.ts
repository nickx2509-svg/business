
import Company from "../../model/company.model";
import User from "../../model/user.model";
import connectDB from "../db";
import { sendMail } from "./mailer";
import { codeEmail, inviteEmail } from "./templates";

/* One email per invite. A failed email never undoes the invite, because the link can still be copied. */
export async function deliverInvite(o: { inviterId: string; companyId: string; to: string; role: string; link: string; inviteId: string; days?: number }) {
  await connectDB();
  const [u, c] = await Promise.all([User.findById(o.inviterId).select("name").lean<{ name: string }>(), Company.findById(o.companyId).select("name").lean<{ name: string }>()]);
  const m = inviteEmail({ inviter: u?.name ?? "A teammate", company: c?.name ?? "your company", role: o.role, link: o.link, days: o.days ?? 7 });
  return sendMail({ to: o.to, subject: m.subject, html: m.html, text: m.text, key: `invite-${o.inviteId}-${o.link.slice(-12)}` });
}

export const deliverCode = (to: string, code: string, purpose = "Your sign-in code", minutes = 10) => {
  const m = codeEmail({ code, minutes, purpose });
  return sendMail({ to, subject: m.subject, html: m.html, text: m.text });
};