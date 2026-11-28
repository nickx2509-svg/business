import crypto from "crypto";

import { runAssistant, type Style } from "./assistant";
import type { Ctx } from "./tools";
import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";
import aiChatModel from "../../model/aiChat.model";
import { limited } from "../rateLimit";

const ID = /^[A-Za-z0-9_-]{20,40}$/;
const nf = () => new AuthError(404, "NOT_FOUND", "Chat not found.");
const scope = (me: Ctx, id: string) => { if (!ID.test(id)) throw nf(); return { publicId: id, companyId: me.companyId, userId: me.userId }; }; // another person's chat looks like it does not exist
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listChats(me: Ctx, q: string) {
  await connectDB();
  const where: Record<string, unknown> = { companyId: me.companyId, userId: me.userId };
  const n = q.trim().slice(0, 60);
  if (n) { const rx = new RegExp(esc(n), "i"); where.$or = [{ title: rx }, { "messages.content": rx }]; }
  const rows = await aiChatModel.find(where).sort({ updatedAt: -1 }).limit(60).select("publicId title updatedAt").lean<{ publicId: string; title: string; updatedAt: Date }[]>();
  return { chats: rows.map((r) => ({ id: r.publicId, title: r.title, updatedAt: r.updatedAt })) };
}

export async function getChat(me: Ctx, id: string) {
  await connectDB();
  const c = await aiChatModel.findOne(scope(me, id)).lean<{ publicId: string; title: string; messages: { _id: unknown; role: string; content: string; tools: string[]; at: Date }[] }>();
  if (!c) throw nf();
  return { id: c.publicId, title: c.title, messages: c.messages.map((m) => ({ id: String(m._id), role: m.role, content: m.content, tools: m.tools ?? [], at: m.at })) };
}

export async function renameChat(me: Ctx, id: string, title: unknown) {
  await connectDB();
  const t = typeof title === "string" ? title.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 80) : "";
  if (t.length < 1) throw new AuthError(400, "VALIDATION_ERROR", "Enter a name.");
  const r = await aiChatModel.updateOne(scope(me, id), { $set: { title: t } });
  if (!r.matchedCount) throw nf();
  return { renamed: true };
}

export async function deleteChat(me: Ctx, id: string) {
  await connectDB();
  const r = await aiChatModel.deleteOne(scope(me, id));
  if (!r.deletedCount) throw nf();
  return { deleted: true };
}

export async function ask(me: Ctx, b: Record<string, unknown>) {
  await connectDB();
  if (limited(`ai:min:${me.userId}`, 12, 60_000)) throw new AuthError(429, "RATE_LIMITED", "You are asking too fast. Wait a moment.");
  if (limited(`ai:day:${me.userId}`, 150, 86_400_000)) throw new AuthError(429, "RATE_LIMITED", "You reached today’s limit of questions.");

  const text = typeof b.text === "string" ? b.text.replace(/\r\n/g, "\n").trim().slice(0, 2000) : "";
  if (!text) throw new AuthError(400, "VALIDATION_ERROR", "Write a question first.");
  const st = (b.style ?? {}) as Partial<Style>;
  const style: Style = { detail: st.detail === "detailed" ? "detailed" : "brief", chart: st.chart === true };

  let history: { role: "user" | "assistant"; content: string }[] = [];
  const existing = typeof b.chatId === "string" && b.chatId ? await aiChatModel.findOne(scope(me, b.chatId)).select("messages").lean<{ messages: { role: "user" | "assistant"; content: string }[] }>() : null;
  if (typeof b.chatId === "string" && b.chatId && !existing) throw nf();
  if (existing) {
    if (existing.messages.length >= 300) throw new AuthError(409, "FULL", "This chat is full. Start a new one.");
    history = existing.messages.map((m) => ({ role: m.role, content: m.content }));
  }

  const out = await runAssistant(me, history, text, style); // nothing is saved if this fails, so a retry never duplicates

  const userMsg = { role: "user" as const, content: text, tools: [] as string[], at: new Date() };
  const aiMsg = { role: "assistant" as const, content: out.content.slice(0, 12000), tools: out.tools, at: new Date() };

  if (!existing) {
    const publicId = crypto.randomBytes(18).toString("base64url");
    const title = text.replace(/\s+/g, " ").slice(0, 60);
    const c = await aiChatModel.create({ companyId: me.companyId, userId: me.userId, publicId, title, messages: [userMsg, aiMsg] });
    const last = c.messages[c.messages.length - 1];
    return { chatId: publicId, title, message: { id: String(last._id), role: "assistant", content: aiMsg.content, tools: aiMsg.tools, at: aiMsg.at } };
  }
  const c = await aiChatModel.findOneAndUpdate(scope(me, b.chatId as string), { $push: { messages: { $each: [userMsg, aiMsg] } } }, { new: true }).lean<{ title: string; messages: { _id: unknown }[] }>();
  if (!c) throw nf();
  return { chatId: b.chatId as string, title: c.title, message: { id: String(c.messages[c.messages.length - 1]._id), role: "assistant", content: aiMsg.content, tools: aiMsg.tools, at: aiMsg.at } };
}