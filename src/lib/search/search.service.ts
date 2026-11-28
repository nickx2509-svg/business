import { Types } from "mongoose";
import connectDB from "../db";
import { limited } from "../rateLimit";
import { Me } from "../home/home.service";
import { AuthError } from "../auth/auth.errors";
import { listTasks } from "../tasks/tasks.service";
import { listTeams } from "../teams/teams.service";
import { listDepartments } from "../departments/departments.services";
import { listProjects } from "../projects/projects.service";
import conversationMemberModel from "../../model/conversationMember.model";
import conversationModel from "../../model/conversation.model";
import { names } from "../messenger/shared";
import { listPeople } from "../people/people.service";


export type Hit = { id: string; type: "task" | "person" | "team" | "department" | "project" | "chat"; title: string; sub: string; path: string };
const sid = (v: unknown) => String(v);
const has = (q: string, ...f: (string | null | undefined)[]) => f.join(" ").toLowerCase().includes(q);

export async function search(me: Me, qRaw: string, typeRaw: string) {
  await connectDB();
  if (limited(`search:${me.userId}`, 60, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many searches. Wait a moment.");
  const q = qRaw.trim().toLowerCase().slice(0, 60);
  const type = typeRaw || "all";
  const want = (t: string) => type === "all" || type === t;
  const cap = type === "all" ? 4 : 15; // a few from each group, or many from one
  const out: Hit[] = [];
  const jobs: Promise<void>[] = [];

  // every list below already applies this person's role scope
  if (want("task")) jobs.push((async () => {
    const qs = new URLSearchParams({ tab: "all", sort: "newest" }); if (q) qs.set("q", q);
    const r = await listTasks(me, qs);
    r.tasks.slice(0, cap).forEach((t) => out.push({ id: t.id, type: "task", title: t.title, sub: `${t.key} · ${t.assignee.name}`, path: `/tasks/${t.id}` }));
  })());
  if (want("person")) jobs.push((async () => {
    const r = await listPeople(me);
    r.people.filter((p) => p.status === "ACTIVE" && (!q || has(q, p.name, p.jobTitle, me.role === "EMPLOYEE" ? "" : p.email))).slice(0, cap).forEach((p) => out.push({ id: p.id, type: "person", title: p.name, sub: p.jobTitle || p.role.toLowerCase(), path: `/people/${p.id}` }));
  })());
  if (want("team")) jobs.push((async () => {
    const r = await listTeams(me);
    r.teams.filter((t) => !q || has(q, t.name, t.description, t.leadName)).slice(0, cap).forEach((t) => out.push({ id: t.id, type: "team", title: t.name, sub: `${t.memberCount} people${t.departmentName ? ` · ${t.departmentName}` : ""}`, path: `/team/${t.id}` }));
  })());
  if (want("department")) jobs.push((async () => {
    const r = await listDepartments(me);
    r.departments.filter((d) => !q || has(q, d.name, d.description, d.headName)).slice(0, cap).forEach((d) => out.push({ id: d.id, type: "department", title: d.name, sub: `${d.people} people · ${d.teams} teams`, path: `/departments` }));
  })());
  if (want("project")) jobs.push((async () => {
    const r = await listProjects(me);
    r.projects.filter((p) => !q || has(q, p.name, p.ownerName)).slice(0, cap).forEach((p) => out.push({ id: p.id, type: "project", title: p.name, sub: `${p.progress}% done · ${p.ownerName}`, path: `/projects/${p.id}` }));
  })());
  // chats: only names of conversations you belong to. Message text is never searched.
  if (want("chat")) jobs.push((async () => {
    const mine = await conversationMemberModel.find({ companyId: me.companyId, userId: me.userId }).distinct("conversationId");
    const convs = await conversationModel.find({ _id: { $in: mine }, companyId: me.companyId, status: "ACTIVE" }).sort({ lastAt: -1 }).limit(80).select("kind name").lean<{ _id: Types.ObjectId; kind: string; name: string }[]>();
    const dmIds = convs.filter((c) => c.kind === "DM").map((c) => c._id);
    const others = dmIds.length ? await conversationMemberModel.find({ conversationId: { $in: dmIds }, userId: { $ne: me.userId } }).select("conversationId userId").lean<{ conversationId: Types.ObjectId; userId: Types.ObjectId }[]>() : [];
    const nm = await names(others.map((o) => o.userId));
    const who = new Map(others.map((o) => [sid(o.conversationId), nm.get(sid(o.userId)) ?? "Unknown"]));
    convs.map((c) => ({ id: sid(c._id), title: c.kind === "DM" ? who.get(sid(c._id)) ?? "Unknown" : c.name, sub: c.kind === "DM" ? "Direct message" : c.kind === "GROUP" ? "Group" : "Broadcast" }))
      .filter((c) => !q || has(q, c.title)).slice(0, cap).forEach((c) => out.push({ id: c.id, type: "chat", title: c.title, sub: c.sub, path: `/messenger?c=${c.id}` }));
  })());

  await Promise.all(jobs);
  const order = ["task", "project", "person", "team", "department", "chat"];
  return { hits: out.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type)) };
}