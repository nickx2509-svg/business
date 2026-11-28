import Company from "../../model/company.model";
import Membership from "../../model/membership.model";
import notificationModel from "../../model/notification.model";
import taskModel from "../../model/task.model";
import User from "../../model/user.model";
import { audit } from "../audit/audit";
import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";

type Me = { userId: string; companyId: string; role: "ADMIN" | "MANAGER" | "EMPLOYEE" };
const clean = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().replace(/\s+/g, " ").slice(0, n) : "");

export async function getMe(me: Me) {
  await connectDB();
  const [u, c, m] = await Promise.all([
    User.findById(me.userId).select("name email").lean<{ name: string; email: string }>(),
    Company.findById(me.companyId).select("name slug plan").lean<{ name: string; slug: string; plan?: string }>(),
    Membership.findOne({ companyId: me.companyId, userId: me.userId }).select("jobTitle createdAt").lean<{ jobTitle?: string; createdAt?: Date }>(),
  ]);
  return { id: me.userId, name: u?.name ?? "", email: u?.email ?? "", role: me.role, jobTitle: m?.jobTitle ?? "", joinedAt: m?.createdAt ?? null, company: { name: c?.name ?? "", slug: c?.slug ?? "", plan: c?.plan ?? "FREE" } };
}

export async function updateProfile(me: Me, b: Record<string, unknown>) {
  await connectDB();
  const name = clean(b.name, 60);
  if (name.length < 2) throw new AuthError(400, "VALIDATION_ERROR", "Enter a name of at least 2 characters.", { name: "Enter a name of at least 2 characters." });
  await User.updateOne({ _id: me.userId }, { $set: { name } });
  return getMe(me);
}

export async function updateCompany(me: Me, b: Record<string, unknown>) {
  await connectDB();
  if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only an admin can change company settings.");
  const name = clean(b.name, 80);
  if (name.length < 2) throw new AuthError(400, "VALIDATION_ERROR", "Enter a company name of at least 2 characters.", { name: "Enter a company name of at least 2 characters." });
  await Company.updateOne({ _id: me.companyId }, { $set: { name } });
  await audit(me, "COMPANY_RENAMED", { type: "company", id: me.companyId, summary: `Renamed to ${name}` });
  return getMe(me);
}

/* "Download my data": what ARGUS holds about you in this workspace */
export async function exportMine(me: Me) {
  await connectDB();
  const [profile, tasks, notes] = await Promise.all([
    getMe(me),
    taskModel.find({ companyId: me.companyId, $or: [{ assigneeId: me.userId }, { createdById: me.userId }] }).sort({ createdAt: -1 }).limit(5000).select("key title status priority dueAt createdAt verifiedAt").lean(),
    notificationModel.find({ companyId: me.companyId, userId: me.userId }).sort({ createdAt: -1 }).limit(1000).select("type title body createdAt").lean(),
  ]);
  return { exportedAt: new Date().toISOString(), profile, tasks, notifications: notes, note: "Private messages are not included. Ask your admin for those." };
}