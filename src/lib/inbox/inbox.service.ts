import { Types } from "mongoose";

import { names, sid, valid, type ConvDoc, type Id, type Me } from "../../lib/messenger/shared";
import connectDB from "../db";
import conversationMemberModel from "../../model/conversationMember.model";
import conversationModel from "../../model/conversation.model";
import messageModel from "../../model/message.model";
import { AuthError } from "../auth/auth.errors";
import { publish } from "../../realtime/publish";

export type InboxItem = {
  id: string; kind: "chat" | "alert" | "broadcast"; source: "notification" | "conversation" | "ack"; refId: string; convId: string | null;
  title: string; sub: string; body: string; at: string; unread: boolean; path: string; needsAck: boolean; archived: boolean;
};

type N = { _id: Id; title: string; body: string; link: string; actorId?: Id | null; readAt?: Date | null; archivedAt?: Date | null; createdAt: Date };
type Ack = { _id: Id; conversationId: Id; senderId: Id; text: string; createdAt: Date };
const first = (n: string) => n.split(" ")[0];

export async function getInbox(me: Me, archived: boolean) {
  await connectDB();
  const base = { companyId: me.companyId, userId: me.userId };

  const [notes, unreadNotes] = await Promise.all([
    Notification.find({ ...base, archivedAt: archived ? { $ne: null } : null }).sort({ createdAt: -1 }).limit(60).lean<N[]>(),
    Notification.countDocuments({ ...base, readAt: null, archivedAt: null }),
  ]);

  let convs: ConvDoc[] = [];
  let state = new Map<string, { lastReadSeq: number; muted: boolean }>();
  let acks: Ack[] = [];
  if (!archived) {
    const mems = await conversationMemberModel.find({ companyId: me.companyId, userId: me.userId }).lean<{ conversationId: Id; lastReadSeq: number; muted: boolean }[]>();
    state = new Map(mems.map((m) => [sid(m.conversationId), m]));
    convs = await conversationModel.find({ _id: { $in: mems.map((m) => m.conversationId) }, companyId: me.companyId, status: "ACTIVE" }).lean<ConvDoc[]>();
    const bcast = convs.filter((c) => c.kind === "BROADCAST").map((c) => c._id);
    if (bcast.length) {
      acks = await messageModel.find({ companyId: me.companyId, conversationId: { $in: bcast }, requireAck: true, deletedAt: null, ackedBy: { $ne: me.userId }, senderId: { $ne: me.userId } })
        .sort({ createdAt: -1 }).limit(20).select("conversationId senderId text createdAt").lean<Ack[]>();
    }
  }

  const unreadConvs = convs.filter((c) => { const m = state.get(sid(c._id)); return !!m && !m.muted && c.msgSeq > m.lastReadSeq; });
  const dmIds = unreadConvs.filter((c) => c.kind === "DM").map((c) => c._id);
  const others = dmIds.length ? await conversationMemberModel.find({ conversationId: { $in: dmIds }, userId: { $ne: me.userId } }).select("conversationId userId").lean<{ conversationId: Id; userId: Id }[]>() : [];
  const nm = await names([...others.map((o) => o.userId), ...unreadConvs.map((c) => c.lastSenderId).filter(Boolean), ...acks.map((a) => a.senderId), ...notes.map((n) => n.actorId).filter(Boolean)]);
  const other = new Map(others.map((o) => [sid(o.conversationId), sid(o.userId)]));
  const convName = new Map(convs.map((c) => [sid(c._id), c.name]));
  const askedAck = new Set(acks.map((a) => sid(a.conversationId)));

  const items: InboxItem[] = [];

  for (const n of notes) {
    items.push({
      id: `n:${sid(n._id)}`, kind: "alert", source: "notification", refId: sid(n._id), convId: null, title: n.title,
      sub: n.actorId ? nm.get(sid(n.actorId)) ?? "" : "", body: n.body, at: n.createdAt.toISOString(), unread: !n.readAt, path: n.link, needsAck: false, archived: !!n.archivedAt,
    });
  }
  for (const c of unreadConvs) {
    if (c.kind === "BROADCAST" && askedAck.has(sid(c._id))) continue; // shown below with its Got it button
    const dm = c.kind === "DM";
    const who = c.lastSenderId ? nm.get(sid(c.lastSenderId)) ?? "" : "";
    items.push({
      id: `c:${sid(c._id)}`, kind: c.kind === "BROADCAST" ? "broadcast" : "chat", source: "conversation", refId: sid(c._id), convId: sid(c._id),
      title: dm ? nm.get(other.get(sid(c._id)) ?? "") ?? "Unknown" : c.name, sub: dm ? "Direct message" : c.kind === "GROUP" ? "Group" : "Broadcast",
      body: dm ? c.lastText : `${first(who)}: ${c.lastText}`, at: new Date(c.lastAt).toISOString(), unread: true, path: `/messenger?c=${sid(c._id)}`, needsAck: false, archived: false,
    });
  }
  for (const a of acks) {
    items.push({
      id: `a:${sid(a._id)}`, kind: "broadcast", source: "ack", refId: sid(a._id), convId: sid(a.conversationId), title: convName.get(sid(a.conversationId)) ?? "Broadcast",
      sub: `From ${nm.get(sid(a.senderId)) ?? "someone"}`, body: a.text.slice(0, 200), at: a.createdAt.toISOString(), unread: true,
      path: `/messenger?c=${sid(a.conversationId)}`, needsAck: true, archived: false,
    });
  }

  items.sort((a, b) => +new Date(b.at) - +new Date(a.at));
  return { items: items.slice(0, 80), unread: archived ? 0 : unreadNotes + unreadConvs.filter((c) => !(c.kind === "BROADCAST" && askedAck.has(sid(c._id)))).length + acks.length };
}

export async function updateNotification(me: Me, id: string, b: Record<string, unknown>) {
  await connectDB();
  if (!valid(id)) throw new AuthError(404, "NOT_FOUND", "Notification not found.");
  const set: Record<string, Date | null> = {};
  if (typeof b.read === "boolean") set.readAt = b.read ? new Date() : null;
  if (typeof b.archived === "boolean") {
    set.archivedAt = b.archived ? new Date() : null;
    if (b.archived) set.readAt = new Date();
  }
  if (!Object.keys(set).length) throw new AuthError(400, "VALIDATION_ERROR", "Nothing to change.");
  const r = await Notification.updateOne({ _id: id, companyId: me.companyId, userId: me.userId }, { $set: set }); // only your own
  if (r.matchedCount === 0) throw new AuthError(404, "NOT_FOUND", "Notification not found.");
  await publish([me.userId], "notification:update", {}); // your other devices follow
  return { updated: true };
}

export async function readAll(me: Me) {
  await connectDB();
  await Notification.updateMany({ companyId: me.companyId, userId: me.userId, readAt: null, archivedAt: null }, { $set: { readAt: new Date() } });
  const mems = await conversationMemberModel.find({ companyId: me.companyId, userId: me.userId }).lean<{ conversationId: Id; lastReadSeq: number }[]>();
  const convs = await conversationModel.find({ _id: { $in: mems.map((m) => m.conversationId) }, status: "ACTIVE" }).select("msgSeq").lean<{ _id: Id; msgSeq: number }[]>();
  const seq = new Map(mems.map((m) => [sid(m.conversationId), m.lastReadSeq]));
  const stale = convs.filter((c) => c.msgSeq > (seq.get(sid(c._id)) ?? 0));
  if (stale.length) {
    await conversationMemberModel.bulkWrite(stale.map((c) => ({ updateOne: { filter: { conversationId: c._id, userId: new Types.ObjectId(me.userId) }, update: { $max: { lastReadSeq: c.msgSeq } } } })));
    await Promise.all(stale.map((c) => publish([me.userId], "conversation:read", { convId: sid(c._id), seq: c.msgSeq })));
  }
  await publish([me.userId], "notification:update", {});
  return { done: true };
}