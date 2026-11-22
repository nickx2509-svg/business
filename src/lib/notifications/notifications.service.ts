
import { names, sid, valid, type Id, type Me } from "../../lib/messenger/shared";
import notificationModel from "../../model/notification.model";
import { publish } from "../../realtime/publish";
import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";
import { CATEGORIES, categoryOf, typesOf } from "./categories";

type N = { _id: Id; type: string; title: string; body: string; link: string; actorId?: Id | null; readAt?: Date | null; archivedAt?: Date | null; createdAt: Date };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function parseCursor(c: string | null) {
  const m = /^(\d{10,16})_([a-f0-9]{24})$/.exec(c ?? "");
  return m ? { d: new Date(Number(m[1])), id: m[2] } : null;
}

export async function listNotifications(me: Me, qs: URLSearchParams) {
  await connectDB();
  const filter = qs.get("filter") ?? "all";
  const where: Record<string, unknown> = { companyId: me.companyId, userId: me.userId, archivedAt: filter === "archived" ? { $ne: null } : null };
  if (filter === "unread") where.readAt = null;

  const cat = qs.get("category") ?? "";
  if ((CATEGORIES as readonly string[]).includes(cat)) where.type = { $in: typesOf(cat) };

  const q = (qs.get("q") ?? "").trim().slice(0, 60);
  if (q) { const rx = new RegExp(esc(q), "i"); where.$or = [{ title: rx }, { body: rx }]; }

  const limit = Math.min(50, Math.max(1, parseInt(qs.get("limit") ?? "20", 10) || 20));
  const cur = parseCursor(qs.get("cursor"));
  const cond = cur ? { $or: [{ createdAt: { $lt: cur.d } }, { createdAt: cur.d, _id: { $lt: cur.id } }] } : {};

  const [rows, unreadByType] = await Promise.all([
    notificationModel.find({ $and: [where, cond] }).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).lean<N[]>(),
    notificationModel.aggregate<{ _id: string; n: number }>([
      { $match: { companyId: new (await import("mongoose")).Types.ObjectId(me.companyId), userId: new (await import("mongoose")).Types.ObjectId(me.userId), archivedAt: null, readAt: null } },
      { $group: { _id: "$type", n: { $sum: 1 } } },
    ]),
  ]);

  const more = rows.length > limit;
  const page = rows.slice(0, limit);
  const nm = await names(page.map((r) => r.actorId).filter(Boolean));

  const counts: Record<string, number> = { all: 0 };
  for (const u of unreadByType) {
    const c = categoryOf(u._id);
    counts.all += u.n;
    counts[c] = (counts[c] ?? 0) + u.n;
  }
  const last = page[page.length - 1];

  return {
    items: page.map((n) => ({
      id: sid(n._id), type: n.type, category: categoryOf(n.type), title: n.title, body: n.body, link: n.link,
      at: n.createdAt.toISOString(), unread: !n.readAt, archived: !!n.archivedAt, actor: n.actorId ? nm.get(sid(n.actorId)) ?? "" : "",
    })),
    nextCursor: more && last ? `${last.createdAt.getTime()}_${sid(last._id)}` : null,
    counts,
    categories: me.role === "EMPLOYEE" ? CATEGORIES.filter((c) => c !== "people") : [...CATEGORIES],
  };
}

const ACTIONS: Record<string, Record<string, Date | null>> = {
  read: { readAt: new Date() }, unread: { readAt: null }, archive: { archivedAt: new Date(), readAt: new Date() }, restore: { archivedAt: null },
};

/* only ever touches your own rows: anything else simply does not match */
export async function bulkUpdate(me: Me, b: Record<string, unknown>) {
  await connectDB();
  const act = typeof b.action === "string" ? b.action : "";
  if (!(act in ACTIONS)) throw new AuthError(400, "VALIDATION_ERROR", "Invalid action.");
  const ids = Array.isArray(b.ids) ? (b.ids.filter(valid) as string[]).slice(0, 100) : [];
  if (!ids.length) throw new AuthError(400, "VALIDATION_ERROR", "Choose at least one notification.");
  const set = act === "read" ? { readAt: new Date() } : act === "archive" ? { archivedAt: new Date(), readAt: new Date() } : ACTIONS[act];
  const r = await Notification.updateMany({ _id: { $in: ids }, companyId: me.companyId, userId: me.userId }, { $set: set });
  if (r.matchedCount === 0) throw new AuthError(404, "NOT_FOUND", "Notification not found.");
  await publish([me.userId], "notification:update", {});
  return { updated: r.modifiedCount };
}

export async function markAllRead(me: Me, b: Record<string, unknown>) {
  await connectDB();
  const where: Record<string, unknown> = { companyId: me.companyId, userId: me.userId, readAt: null, archivedAt: null };
  if (typeof b.category === "string" && (CATEGORIES as readonly string[]).includes(b.category)) where.type = { $in: typesOf(b.category) };
  const r = await Notification.updateMany(where, { $set: { readAt: new Date() } });
  await publish([me.userId], "notification:update", {});
  return { updated: r.modifiedCount };
}