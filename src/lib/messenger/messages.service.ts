import crypto from "crypto";
import { NextResponse } from "next/server";
import { Types } from "mongoose";

import {
  EMOJI, body as cleanBody, bad, ensureBroadcast, forbidden, getConv, memberUserIds, names, nf, resolveAudience, sid, valid,
  type ConvDoc, type Id, type Me,
} from "./shared";
import messageModel from "../../model/message.model";
import messageFileModel from "../../model/messageFile.model";
import conversationMemberModel from "../../model/conversationMember.model";
import connectDB from "../db";
import { limited } from "../rateLimit";
import { AuthError } from "../auth/auth.errors";
import conversationModel from "../../model/conversation.model";
import { publish } from "../../realtime/publish";
import { getFile, putFile, removeFile } from "../tasks/storage";
import { inlineAllowed, inspectFile, MAX_BYTES } from "../tasks/file.rules";
import { sendPush } from "../push/send";

type MsgDoc = {
  _id: Id; seq: number; conversationId: Id; senderId: Id; text: string; replyToId?: Id | null; fileIds: Id[]; edited: boolean;
  deletedAt?: Date | null; reactions: { emoji: string; userIds: Id[] }[]; requireAck: boolean; ackedBy: Id[]; clientId?: string; createdAt: Date;
};
const MAX_FILES_PER_MESSAGE = 5;
const preview = (text: string, files: number) => (text ? text.replace(/\s+/g, " ").slice(0, 120) : files ? `${files} attachment${files > 1 ? "s" : ""}` : "");

/* The same shape goes to REST responses and to every socket, so it has no "mine" flags */
async function present(convId: Id, memberCount: number, rows: MsgDoc[]) {
  const replyIds = rows.map((r) => r.replyToId).filter(Boolean) as Id[];
  const fileIds = rows.flatMap((r) => (r.deletedAt ? [] : r.fileIds));
  const [replies, files] = await Promise.all([
    replyIds.length ? messageModel.find({ _id: { $in: replyIds }, conversationId: convId }).select("senderId text deletedAt").lean<{ _id: Id; senderId: Id; text: string; deletedAt?: Date | null }[]>() : Promise.resolve([]),
    fileIds.length ? messageFileModel.find({ _id: { $in: fileIds }, conversationId: convId }).select("name size mime").lean<{ _id: Id; name: string; size: number; mime: string }[]>() : Promise.resolve([]),
  ]);
  const nm = await names([...rows.map((r) => r.senderId), ...replies.map((r) => r.senderId)]);
  const rep = new Map(replies.map((r) => [sid(r._id), r]));
  const fl = new Map(files.map((f) => [sid(f._id), f]));

  return rows.map((r) => {
    const gone = !!r.deletedAt;
    const rp = r.replyToId ? rep.get(sid(r.replyToId)) : undefined;
    return {
      id: sid(r._id), seq: r.seq, convId: sid(convId), clientId: r.clientId ?? null, senderId: sid(r.senderId), senderName: nm.get(sid(r.senderId)) ?? "Unknown",
      text: gone ? "" : r.text, at: r.createdAt, edited: r.edited, deleted: gone,
      replyTo: rp && !gone ? { id: sid(rp._id), senderName: nm.get(sid(rp.senderId)) ?? "Unknown", text: rp.deletedAt ? "Message deleted" : rp.text.slice(0, 120) } : null,
      reactions: gone ? [] : r.reactions.filter((x) => x.userIds.length).map((x) => ({ emoji: x.emoji, userIds: x.userIds.map(sid) })),
      files: gone ? [] : r.fileIds.map((f) => fl.get(sid(f))).filter(Boolean).map((f) => ({ id: sid(f!._id), name: f!.name, size: f!.size, mime: f!.mime })),
      ack: r.requireAck && !gone ? { by: r.ackedBy.map(sid), total: Math.max(0, memberCount - 1) } : null,
    };
  });
}
export type PresentedMessage = Awaited<ReturnType<typeof present>>[number];

async function presentOne(c: ConvDoc, id: Id | string) {
  const row = await messageModel.findById(id).lean<MsgDoc>();
  if (!row) throw nf("Message");
  const n = await conversationMemberModel.countDocuments({ conversationId: c._id });
  return (await present(c._id, n, [row]))[0];
}

/* ---------------- history, newest first in pages ---------------- */
export async function listMessages(me: Me, convId: string, qs: URLSearchParams) {
  await connectDB();
  const { c, m } = await getConv(me, convId);
  const before = parseInt(qs.get("before") ?? "", 10);
  const limit = 40;
  const rows = await messageModel.find({ conversationId: c._id, ...(before > 0 ? { seq: { $lt: before } } : {}) }).sort({ seq: -1 }).limit(limit + 1).lean<MsgDoc[]>();
  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit).reverse();
  const n = await conversationMemberModel.countDocuments({ conversationId: c._id });
  return { messages: await present(c._id, n, page), hasMore, lastReadSeq: m.lastReadSeq };
}

/* ---------------- sending ---------------- */
type Input = { text: string; replyToId: string | null; fileIds: string[]; clientId: string | null; requireAck: boolean };

function parseInput(b: Record<string, unknown>): Input {
  const text = cleanBody(b.text, 4000);
  const fileIds = Array.isArray(b.fileIds) ? (b.fileIds.filter(valid) as string[]).slice(0, MAX_FILES_PER_MESSAGE) : [];
  if (!text && fileIds.length === 0) throw bad("Write a message or attach a file.", "text");
  return {
    text, fileIds, requireAck: b.requireAck === true,
    replyToId: valid(b.replyToId) ? b.replyToId : null,
    clientId: typeof b.clientId === "string" && /^[A-Za-z0-9-]{8,64}$/.test(b.clientId) ? b.clientId : null,
  };
}

async function insertMessage(me: Me, c: ConvDoc, input: Input, extraRecipients: string[] = []) {
  if (limited(`msg:${me.userId}`, 60, 60_000)) throw new AuthError(429, "RATE_LIMITED", "You are sending messages too fast. Wait a moment.");

  // A retry of the same send returns the first result and sends nothing twice
  if (input.clientId) {
    const prev = await messageModel.findOne({ conversationId: c._id, senderId: me.userId, clientId: input.clientId }).select("_id");
    if (prev) return presentOne(c, prev._id);
  }
  if (input.replyToId && !(await messageModel.exists({ _id: input.replyToId, conversationId: c._id }))) throw nf("Message");

  const fileIds = input.fileIds;
  if (fileIds.length) {
    const found = await messageFileModel.countDocuments({ _id: { $in: fileIds }, conversationId: c._id, uploadedBy: me.userId, messageId: null });
    if (found !== fileIds.length) throw bad("A file is no longer available. Attach it again.");
  }

  const upd = await conversationModel.findOneAndUpdate(
    { _id: c._id },
    { $inc: { msgSeq: 1 }, $set: { lastAt: new Date(), lastText: preview(input.text, fileIds.length), lastSenderId: me.userId } },
    { new: true },
  );
  const seq = (upd as unknown as ConvDoc).msgSeq;

  let doc;
  try {
    doc = await messageModel.create({
      companyId: me.companyId, conversationId: c._id, seq, senderId: me.userId, text: input.text, replyToId: input.replyToId,
      fileIds, requireAck: c.kind === "BROADCAST" && input.requireAck, clientId: input.clientId ?? undefined,
    });
  } catch (e) {
    if ((e as { code?: number }).code === 11000 && input.clientId) {
      const prev = await messageModel.findOne({ conversationId: c._id, senderId: me.userId, clientId: input.clientId }).select("_id");
      if (prev) return presentOne(c, prev._id);
    }
    throw e;
  }
  if (fileIds.length) await messageFileModel.updateMany({ _id: { $in: fileIds } }, { $set: { messageId: doc._id } });
  await conversationMemberModel.updateOne({ conversationId: c._id, userId: me.userId }, { $max: { lastReadSeq: seq } });

  const message = await presentOne(c, doc._id);
  const members = Array.from(new Set([...(await memberUserIds(c._id)), ...extraRecipients]));
  await publish(members, "message:new", { convId: sid(c._id), message }); // save first, publish second
  const others = (await memberUserIds(c._id)).filter((u) => u !== me.userId);
await sendPush(others, { title: c.kind === "DM" ? me.name : c.name || "New message", body: input.text || "Attachment", data: { link: `/messenger/${c.publicId}` } })
  return message;
}

export async function sendMessage(me: Me, convId: string, b: Record<string, unknown>) {
  await connectDB();
  const { c } = await getConv(me, convId);
  const input = parseInput(b);
  if (c.kind === "BROADCAST") return { message: await postBroadcast(me, { ...b, audienceKey: c.audienceKey }) };
  return { message: await insertMessage(me, c, input) };
}

export async function postBroadcast(me: Me, b: Record<string, unknown>) {
  await connectDB();
  const input = parseInput(b);
  const aud = await resolveAudience(me, b.audienceKey); // permission check lives here
  const { c, added, dropped } = await ensureBroadcast(me, aud);
  if (added.length) await publish(added, "conversation:new", { convId: sid(c._id) });
  if (dropped.length) await publish(dropped, "conversation:removed", { convId: sid(c._id) });
  return insertMessage(me, c, input);
}

/* ---------------- edit, delete, react, acknowledge ---------------- */
async function loadMessage(me: Me, messageId: string) {
  if (!valid(messageId)) throw nf("Message");
  const msg = await messageModel.findOne({ _id: messageId, companyId: me.companyId });
  if (!msg) throw nf("Message");
  const { c } = await getConv(me, sid(msg.conversationId)); // proves you are in the conversation
  return { c, msg };
}
const announce = async (c: ConvDoc, id: Id) => {
  const message = await presentOne(c, id);
  await publish(await memberUserIds(c._id), "message:update", { convId: sid(c._id), message });
  return message;
};

export async function editMessage(me: Me, messageId: string, text: unknown) {
  await connectDB();
  const { c, msg } = await loadMessage(me, messageId);
  if (sid(msg.senderId) !== me.userId) throw forbidden("You can only edit your own messages.");
  if (msg.deletedAt) throw bad("This message was deleted.");
  const t = cleanBody(text, 4000);
  if (!t && msg.fileIds.length === 0) throw bad("A message cannot be empty.", "text");
  if (t !== msg.text) { msg.text = t; msg.edited = true; await msg.save(); }
  return { message: await announce(c, msg._id) };
}

export async function deleteMessage(me: Me, messageId: string) {
  await connectDB();
  const { c, msg } = await loadMessage(me, messageId);
  const own = sid(msg.senderId) === me.userId;
  if (!own && !(me.role === "ADMIN" && c.kind !== "DM")) throw forbidden("You can only delete your own messages.");
  if (msg.deletedAt) return { message: await presentOne(c, msg._id) };

  const files = await messageFileModel.find({ messageId: msg._id }).select("key").lean<{ _id: Id; key: string }[]>();
  await messageModel.updateOne({ _id: msg._id }, { $set: { deletedAt: new Date(), text: "", reactions: [], fileIds: [] } });
  await messageFileModel.deleteMany({ messageId: msg._id });
  await Promise.all(files.map((f) => removeFile(f.key)));
  const last = await messageModel.findOne({ conversationId: c._id, deletedAt: null }).sort({ seq: -1 }).select("text fileIds").lean<{ text: string; fileIds: Id[] }>();
  await conversationModel.updateOne({ _id: c._id }, { $set: { lastText: last ? preview(last.text, last.fileIds.length) : "" } });
  return { message: await announce(c, msg._id) };
}

export async function toggleReaction(me: Me, messageId: string, emoji: unknown) {
  await connectDB();
  if (typeof emoji !== "string" || !EMOJI.includes(emoji)) throw bad("Choose one of the available reactions.");
  const { c, msg } = await loadMessage(me, messageId);
  if (msg.deletedAt) throw bad("This message was deleted.");
  const u = new Types.ObjectId(me.userId);

  const has = await messageModel.exists({ _id: msg._id, reactions: { $elemMatch: { emoji, userIds: u } } });
  if (has) await messageModel.updateOne({ _id: msg._id }, { $pull: { "reactions.$[e].userIds": u } }, { arrayFilters: [{ "e.emoji": emoji }] });
  else {
    const r = await messageModel.updateOne({ _id: msg._id, "reactions.emoji": emoji }, { $addToSet: { "reactions.$.userIds": u } });
    if (r.matchedCount === 0) await messageModel.updateOne({ _id: msg._id, "reactions.emoji": { $ne: emoji } }, { $push: { reactions: { emoji, userIds: [u] } } });
  }
  return { message: await announce(c, msg._id) };
}

export async function acknowledge(me: Me, messageId: string) {
  await connectDB();
  const { c, msg } = await loadMessage(me, messageId);
  if (!msg.requireAck || msg.deletedAt) throw bad("This message does not ask for acknowledgment.");
  if (sid(msg.senderId) === me.userId) throw bad("You sent this message.");
  await messageModel.updateOne({ _id: msg._id }, { $addToSet: { ackedBy: new Types.ObjectId(me.userId) } });
  return { message: await announce(c, msg._id) };
}

/* ---------------- read state (synced to your other devices) ---------------- */
export async function markRead(me: Me, convId: string, seq: unknown) {
  await connectDB();
  const { c } = await getConv(me, convId);
  const n = typeof seq === "number" && Number.isFinite(seq) ? Math.min(Math.floor(seq), c.msgSeq) : c.msgSeq;
  await conversationMemberModel.updateOne({ conversationId: c._id, userId: me.userId }, { $max: { lastReadSeq: n } });
  await publish([me.userId], "conversation:read", { convId: sid(c._id), seq: n });
  return { read: n };
}

/* ---------------- files (private, checked on every download) ---------------- */
export async function uploadFile(me: Me, convId: string, form: FormData) {
  await connectDB();
  if (limited(`mupload:${me.userId}`, 30, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many uploads. Wait a minute.");
  const { c } = await getConv(me, convId);
  if (c.kind === "BROADCAST") await resolveAudience(me, c.audienceKey); // only people who may post may attach

  const file = form.get("file");
  if (!(file instanceof File)) throw bad("Choose a file.");
  if (file.size > MAX_BYTES) throw new AuthError(413, "FILE_SIZE", "Files can be up to 10 MB.");
  if ((await messageFileModel.countDocuments({ conversationId: c._id, uploadedBy: me.userId, messageId: null })) >= MAX_FILES_PER_MESSAGE) {
    throw new AuthError(409, "TOO_MANY_FILES", `You can attach up to ${MAX_FILES_PER_MESSAGE} files to one message.`);
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const info = inspectFile(file.name, buf); // checks the real contents
  const key = `argus/${me.companyId}/chat/${sid(c._id)}/${crypto.randomUUID()}.${info.ext}`;
  await putFile(key, buf);
  try {
    const d = await messageFileModel.create({ companyId: me.companyId, conversationId: c._id, uploadedBy: me.userId, name: info.name, ext: info.ext, mime: info.mime, size: buf.length, key });
    return { id: sid(d._id), name: info.name, size: buf.length, mime: info.mime };
  } catch (e) { await removeFile(key); throw e; }
}

export async function downloadFile(me: Me, convId: string, fileId: string) {
  await connectDB();
  const { c } = await getConv(me, convId);
  if (!valid(fileId)) throw nf("File");
  const f = await messageFileModel.findOne({ _id: fileId, conversationId: c._id, companyId: me.companyId });
  if (!f || (!f.messageId && sid(f.uploadedBy) !== me.userId)) throw nf("File");
  const buf = await getFile(f.key);
  const res = new NextResponse(new Uint8Array(buf), { status: 200 });
  res.headers.set("Content-Type", f.mime);
  res.headers.set("Content-Length", String(buf.length));
  res.headers.set("Content-Disposition", `${inlineAllowed(f.ext) ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name)}`);
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

