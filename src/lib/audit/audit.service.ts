import { Types } from "mongoose";

import { ACTIONS, GROUPS } from "./audit";
import connectDB from "../db";
import auditEventModel from "../../model/auditEvent.model";
import User from "../../model/user.model";

type Row = { _id: Types.ObjectId; actorId: Types.ObjectId; action: string; summary: string; createdAt: Date };
const cursorOf = (c: string | null) => { const m = /^(\d{10,16})_([a-f0-9]{24})$/.exec(c ?? ""); return m ? { d: new Date(Number(m[1])), id: m[2] } : null; };

export async function listAudit(me: { companyId: string }, qs: URLSearchParams) {
  await connectDB();
  const where: Record<string, unknown> = { companyId: me.companyId };
  const g = qs.get("group") ?? "";
  if (GROUPS.includes(g)) where.action = { $in: Object.keys(ACTIONS).filter((k) => ACTIONS[k].group === g) };
  const days = Number(qs.get("days"));
  if ([1, 7, 30, 90].includes(days)) where.createdAt = { $gte: new Date(Date.now() - days * 864e5) };

  const cur = cursorOf(qs.get("cursor"));
  const cond = cur ? { $or: [{ createdAt: { $lt: cur.d } }, { createdAt: cur.d, _id: { $lt: cur.id } }] } : {};
  const rows = await auditEventModel.find({ $and: [where, cond] }).sort({ createdAt: -1, _id: -1 }).limit(41).lean<Row[]>();
  const page = rows.slice(0, 40);
  const users = await User.find({ _id: { $in: page.map((r) => r.actorId) } }).select("name").lean<{ _id: Types.ObjectId; name: string }[]>();
  const nm = new Map(users.map((u) => [String(u._id), u.name]));
  const last = page[page.length - 1];
  return {
    groups: GROUPS,
    items: page.map((r) => ({ id: String(r._id), actor: nm.get(String(r.actorId)) ?? "Unknown", label: ACTIONS[r.action]?.label ?? r.action, group: ACTIONS[r.action]?.group ?? "", summary: r.summary, at: r.createdAt })),
    nextCursor: rows.length > 40 && last ? `${last.createdAt.getTime()}_${String(last._id)}` : null,
  };
}