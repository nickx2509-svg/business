
import { Types } from "mongoose";
import { FETCH, resolveScope, type Me } from "./reports.data";
import { REPORTS, STATUS_LABEL, byId, type Col, type ReportDef } from "./reports.registry";
import { fmt, safeTz } from "./format";
import { toCsv, toDocx, toPdf, toXlsx, type Meta } from "./formats";
import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";
import teamModel from "../../model/team.model";
import TeamMember from "../../model/TeamMember";
import departmentModel from "../../model/department.model";
import Membership from "../../model/membership.model";
import User from "../../model/user.model";
import Company from "../../model/company.model";
import { limited } from "../rateLimit";
import auditLogModel from "../../model/auditLog.model";

export const MAX_ROWS = 5000;
const PREVIEW = 25;
const FORMATS = { xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", name: "Excel" }, pdf: { mime: "application/pdf", name: "PDF" }, docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", name: "Word" }, csv: { mime: "text/csv; charset=utf-8", name: "CSV" } } as const;
type Format = keyof typeof FORMATS;

const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
const oneLine = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().replace(/\s+/g, " ").slice(0, max) : "");
type Id = Types.ObjectId;
const sid = (v: unknown) => String(v);

/* ------------------------------------------------------------------ meta */
export async function reportMeta(me: Me) {
  await connectDB();
  const types = REPORTS.filter((r) => r.roles.includes(me.role)).map((r) => ({
    id: r.id, label: r.label, desc: r.desc, scoped: r.scoped && me.role !== "EMPLOYEE", dateLabel: r.dateLabel, statusFilter: r.statusFilter,
    columns: r.columns.map((c) => ({ key: c.key, label: c.label, type: c.type, on: c.on })),
  }));

  let teams: { id: string; name: string }[] = [];
  let departments: { id: string; name: string }[] = [];
  let people: { id: string; name: string }[] = [];
  if (me.role !== "EMPLOYEE") {
    const tf: Record<string, unknown> = { companyId: me.companyId, status: "ACTIVE" };
    if (me.role === "MANAGER") tf._id = { $in: await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId") };
    teams = (await teamModel.find(tf).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>()).map((t) => ({ id: sid(t._id), name: t.name }));
    if (me.role === "ADMIN") departments = (await departmentModel.find({ companyId: me.companyId }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>()).map((d) => ({ id: sid(d._id), name: d.name }));

    let ids: unknown[];
    if (me.role === "ADMIN") ids = await Membership.find({ companyId: me.companyId, status: "ACTIVE" }).distinct("userId");
    else {
      const mine = await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId");
      ids = Array.from(new Set([me.userId, ...(await TeamMember.find({ companyId: me.companyId, teamId: { $in: mine } }).distinct("userId")).map(sid)]));
    }
    people = (await User.find({ _id: { $in: ids } }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>()).map((u) => ({ id: sid(u._id), name: u.name }));
  }
  return {
    meRole: me.role, types, scope: { teams, departments, people }, maxRows: MAX_ROWS,
    statuses: Object.entries(STATUS_LABEL).map(([id, label]) => ({ id, label })),
    formats: (Object.keys(FORMATS) as Format[]).map((id) => ({ id, label: FORMATS[id].name })),
  };
}

/* ----------------------------------------------------------------- build */
function pickColumns(def: ReportDef, raw: unknown): Col[] {
  if (Array.isArray(raw) && raw.length) {
    const seen = new Set<string>();
    const cols: Col[] = [];
    for (const k of raw.slice(0, 30)) {
      const c = def.columns.find((x) => x.key === k);
      if (!c) throw bad("One of the chosen columns does not exist.", "columns");
      if (!seen.has(c.key)) { seen.add(c.key); cols.push(c); }
    }
    return cols;
  }
  return def.columns.filter((c) => c.on);
}

function parseDay(v: unknown, end: boolean, field: string): Date | null {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw bad("Choose a valid date.", field);
  const d = new Date(`${v}T${end ? "23:59:59.999" : "00:00:00.000"}Z`);
  if (Number.isNaN(d.getTime()) || d.getUTCFullYear() < 2000 || d.getUTCFullYear() > 2100) throw bad("Choose a valid date.", field);
  return d;
}

async function build(me: Me, body: Record<string, unknown>, limit: number) {
  await connectDB();
  const def = byId(body.type);
  if (!def) throw bad("Choose a report type.", "type");
  if (!def.roles.includes(me.role)) throw new AuthError(403, "FORBIDDEN", "You cannot create this report.");

  const cols = pickColumns(def, body.columns);
  const tz = safeTz(body.tz);
  const from = def.dateLabel ? parseDay(body.from, false, "from") : null;
  const to = def.dateLabel ? parseDay(body.to, true, "to") : null;
  if (from && to && from > to) throw bad("The start date is after the end date.", "from");
  const status = def.statusFilter && Array.isArray(body.status) ? (body.status as unknown[]).filter((s): s is string => typeof s === "string" && s in STATUS_LABEL).slice(0, 8) : [];

  const scope = def.scoped ? await resolveScope(me, body.scope && typeof body.scope === "object" ? (body.scope as Record<string, unknown>) : {}) : { ids: null, label: "" };
  const { rows, total } = await FETCH[def.id](me, { from, to, status, userIds: scope.ids, limit });
  const company = await Company.findById(me.companyId).select("name").lean<{ name: string }>();

  const day = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  const period = !def.dateLabel ? "Current state" : from && to ? `${day.format(from)} to ${day.format(to)} (${def.dateLabel})` : from ? `From ${day.format(from)} (${def.dateLabel})` : to ? `Until ${day.format(to)} (${def.dateLabel})` : "All time";
  const title = oneLine(body.title, 80) || `${def.label} report`;
  const when = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz }).format(new Date());
  const filters = [scope.label && `Scope: ${scope.label}`, `Period: ${period}`, status.length && `Status: ${status.map((s) => STATUS_LABEL[s]).join(", ")}`].filter(Boolean) as string[];

  const meta: Meta = {
    title,
    lines: [company?.name ?? "", ...filters, `Generated by ${me.name} on ${when} (${tz})  ·  ${total} ${total === 1 ? "row" : "rows"}`].filter(Boolean),
    about: [["Report", def.label], ["Company", company?.name ?? ""], ...filters.map((f): [string, string] => { const i = f.indexOf(": "); return i > 0 ? [f.slice(0, i), f.slice(i + 2)] : ["Filter", f]; }),
      ["Generated by", me.name], ["Generated on", `${when} (${tz})`], ["Rows", String(total)]],
  };
  return { def, cols, rows, total, tz, meta, scopeLabel: scope.label, period, from, to };
}

/* --------------------------------------------------------------- preview */
export async function previewReport(me: Me, body: Record<string, unknown>) {
  const r = await build(me, body, PREVIEW);
  return {
    title: r.meta.title, lines: r.meta.lines,
    columns: r.cols.map((c) => ({ key: c.key, label: c.label, type: c.type })),
    rows: r.rows.map((row) => r.cols.map((c) => fmt(row[c.key], c.type, r.tz))),
    total: r.total, shown: r.rows.length, tooBig: r.total > MAX_ROWS,
  };
}

/* ---------------------------------------------------------------- export */
export async function exportReport(me: Me, body: Record<string, unknown>) {
  if (limited(`export:${me.userId}`, 10, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many exports. Wait a minute.");
  const format = body.format as Format;
  if (!(format in FORMATS)) throw bad("Choose a file format.", "format");

  const r = await build(me, body, MAX_ROWS + 1);
  if (r.total > MAX_ROWS) throw new AuthError(409, "TOO_MANY", `This report has ${r.total} rows. A file can hold up to ${MAX_ROWS}. Narrow the dates or the scope.`);

  const buf = format === "xlsx" ? await toXlsx(r.meta, r.cols, r.rows, r.tz)
    : format === "pdf" ? await toPdf(r.meta, r.cols, r.rows, r.tz)
    : format === "docx" ? await toDocx(r.meta, r.cols, r.rows, r.tz)
    : toCsv(r.cols, r.rows, r.tz);

  await auditLogModel.create({
    companyId: me.companyId, actorId: me.userId, action: "REPORT_EXPORT", summary: `${r.def.label} (${format.toUpperCase()}), ${r.total} rows`,
    meta: { type: r.def.id, format, rows: r.total, scope: r.scopeLabel, period: r.period, columns: r.cols.map((c) => c.key) },
  });

  const slug = r.meta.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "report";
  return { buf, mime: FORMATS[format].mime, filename: `${slug}-${new Date().toISOString().slice(0, 10)}.${format}` };
}

/* --------------------------------------------------------------- history */
export async function exportHistory(me: Me) {
  await connectDB();
  const where: Record<string, unknown> = { companyId: me.companyId, action: "REPORT_EXPORT" };
  if (me.role !== "ADMIN") where.actorId = me.userId;
  const rows = await auditLogModel.find(where).sort({ createdAt: -1 }).limit(12).lean<{ _id: Id; actorId: Id; summary: string; createdAt: Date; meta?: { type?: string; format?: string; rows?: number } }[]>();
  const u = await User.find({ _id: { $in: rows.map((x) => x.actorId) } }).select("name").lean<{ _id: Id; name: string }[]>();
  const nm = new Map(u.map((x) => [sid(x._id), x.name]));
  return { exports: rows.map((x) => ({ id: sid(x._id), by: nm.get(sid(x.actorId)) ?? "Unknown", at: x.createdAt, type: x.meta?.type ?? "", format: x.meta?.format ?? "", rows: x.meta?.rows ?? 0 })) };
}