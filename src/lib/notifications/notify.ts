import Membership from "../../model/membership.model";
import notificationModel from "../../model/notification.model";
import TeamMember from "../../model/TeamMember";
import { publish } from "../../realtime/publish";
import { sendPush } from "../push/send";


export type NotifyInput = { type: string; title: string; body?: string; link: string; actorId?: string };

const clip = (s: string, n: number) => s.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

export async function notify(companyId: string, userIds: unknown[], n: NotifyInput) {
  try {
    const link = n.link.startsWith("/") && !n.link.startsWith("//") ? n.link.slice(0, 200) : "/";
    const wanted = Array.from(new Set(userIds.filter(Boolean).map(String))).filter((u) => u !== n.actorId); // never notify yourself
    if (!wanted.length) return;
    const active = (await Membership.find({ companyId, status: "ACTIVE", userId: { $in: wanted } }).distinct("userId")).map(String);
    if (!active.length) return;
    await notificationModel.insertMany(active.map((userId) => ({
      companyId, userId, type: n.type, title: clip(n.title, 80), body: clip(n.body ?? "", 200), link, actorId: n.actorId ?? null,
    })));
    await publish(active, "notification:new", {});
    await sendPush(userIds, { title: n.title, body: n.body, data: { link: n.link ?? "" } });
  } catch (e) {
    console.warn("[notify] failed:", e instanceof Error ? e.message : "unknown");
  }
}

/* Who should check proof: admins, plus managers who share a team with the assignee or created the task */
export async function reviewersFor(companyId: string, assigneeId: unknown, createdById: unknown) {
  const admins = await Membership.find({ companyId, status: "ACTIVE", role: "ADMIN" }).distinct("userId");
  const teams = await TeamMember.find({ companyId, userId: assigneeId }).distinct("teamId");
  const mates = teams.length ? await TeamMember.find({ companyId, teamId: { $in: teams } }).distinct("userId") : [];
  const mgrs = await Membership.find({ companyId, status: "ACTIVE", role: "MANAGER", userId: { $in: [...mates, createdById] } }).distinct("userId");
  return [...admins, ...mgrs].map(String);
}