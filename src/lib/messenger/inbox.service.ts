import crypto from "crypto";
import { Types } from "mongoose";

import { audienceOptions, type Me } from "./shared";
import connectDB from "../db";
import conversationMemberModel from "../../model/conversationMember.model";
import conversationModel from "../../model/conversation.model";
import Membership from "../../model/membership.model";
import User from "../../model/user.model";
import authSessionModel from "../../model/authSession.model";
import { ConvDoc, Id, names, newKey, onlineSet, sid } from "./core";


async function repair(me: Me) {
  const mineRows = await conversationMemberModel.find({ companyId: me.companyId, userId: me.userId }).distinct("conversationId");
  const lost = await conversationModel.find({
    companyId: me.companyId, _id: { $nin: mineRows }, status: { $ne: "ARCHIVED" },
    $or: [{ createdBy: me.userId }, { dmKey: new RegExp(`(^|_)${me.userId}(_|$)`) }],
  }).select("_id kind dmKey").lean<{ _id: Id; kind: string; dmKey?: string }[]>();
  if (!lost.length) return;
  const ops = lost.flatMap((c) => {
    const people = c.kind === "DM" && c.dmKey ? c.dmKey.split("_") : [me.userId];
    return people.filter((u) => Types.ObjectId.isValid(u)).map((u) => ({ updateOne: { filter: { conversationId: c._id, userId: u }, update: { $setOnInsert: { companyId: me.companyId, conversationId: c._id, userId: u, role: u === me.userId && c.kind !== "DM" ? "OWNER" : "MEMBER", lastReadSeq: 0 } }, upsert: true } }));
  });
  await conversationMemberModel.bulkWrite(ops);
}

export async function inbox(me: Me) {
  await connectDB();
  await repair(me).catch(() => undefined); // a repair problem must never hide the list

  const mine = await conversationMemberModel.find({ companyId: me.companyId, userId: me.userId }).select("conversationId lastReadSeq").lean<{ conversationId: Id; lastReadSeq: number }[]>();
  const read = new Map(mine.map((m) => [sid(m.conversationId), m.lastReadSeq ?? 0]));
  const convs = mine.length
    ? await conversationModel.find({ _id: { $in: mine.map((m) => m.conversationId) }, companyId: me.companyId, status: { $ne: "ARCHIVED" } }).lean<ConvDoc[]>()
    : [];

  /* every conversation gets its random key the first time it is listed */
  await Promise.all(convs.filter((c) => !c.publicId).map(async (c) => {
    const key = newKey();
    await conversationModel.updateOne({ _id: c._id, $or: [{ publicId: { $exists: false } }, { publicId: null }] }, { $set: { publicId: key } });
    c.publicId = (await conversationModel.findById(c._id).select("publicId").lean<{ publicId?: string }>())?.publicId ?? key;
  }));

  const dmIds = convs.filter((c) => c.kind === "DM").map((c) => c._id);
  const bigIds = convs.filter((c) => c.kind !== "DM").map((c) => c._id);
  const [peers, counts, staff] = await Promise.all([
    dmIds.length ? conversationMemberModel.find({ conversationId: { $in: dmIds }, userId: { $ne: me.userId } }).select("conversationId userId").lean<{ conversationId: Id; userId: Id }[]>() : [],
    bigIds.length ? conversationMemberModel.aggregate<{ _id: Id; n: number }>([{ $match: { conversationId: { $in: bigIds } } }, { $group: { _id: "$conversationId", n: { $sum: 1 } } }]) : [],
    Membership.find({ companyId: me.companyId, status: "ACTIVE", userId: { $ne: me.userId } }).select("userId role jobTitle").lean<{ userId: Id; role: string; jobTitle?: string }[]>(),
  ]);
  const ids = [...staff.map((s) => s.userId), ...peers.map((p) => p.userId)];
  const [nm, on] = await Promise.all([names(ids), onlineSet(ids)]);
  const peerOf = new Map(peers.map((p) => [sid(p.conversationId), sid(p.userId)]));
  const count = new Map(counts.map((c) => [sid(c._id), c.n]));

  const conversations = convs.map((c) => {
    const peer = c.kind === "DM" ? peerOf.get(sid(c._id)) ?? null : null;
    return {
      id: sid(c._id), key: c.publicId as string, kind: c.kind, peerId: peer,
      name: c.kind === "DM" ? (peer ? nm.get(peer) ?? "Unknown" : "Unknown") : c.name || (c.kind === "BROADCAST" ? "Broadcast" : "Group"),
      online: peer ? on.has(peer) : false, members: count.get(sid(c._id)) ?? 2,
      lastText: c.lastText ?? "", lastAt: c.lastAt ?? c.createdAt ?? null, unread: Math.max(0, (c.msgSeq ?? 0) - (read.get(sid(c._id)) ?? 0)),
    };
  }).sort((a, b) => +new Date(b.lastAt ?? 0) - +new Date(a.lastAt ?? 0));

  return {
    meId: me.userId, conversations,
    audiences: await audienceOptions(me).catch(() => []),
    people: staff.map((s) => ({ id: sid(s.userId), name: nm.get(sid(s.userId)) ?? "Unknown", jobTitle: s.jobTitle ?? "", role: s.role, online: on.has(sid(s.userId)) })).sort((a, b) => a.name.localeCompare(b.name)),
  };
}