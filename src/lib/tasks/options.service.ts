
import connectDB from "../db";
import TeamMember from "../../model/TeamMember";
import teamModel from "../../model/team.model";
import projectModel from "../../model/project.model";
import User from "../../model/user.model";
import Membership from "../../model/membership.model";
import { visibleFilter , type PMe } from "../projects/projects.access";

type Id = import("mongoose").Types.ObjectId;
const sid = (v: unknown) => String(v);

/* Projects, teams and the people inside each, limited to what this person can see */
export async function taskOptions(me:PMe ) {
  await connectDB();
  const [projects, myTeams] = await Promise.all([
    projectModel.find({ $and: [visibleFilter(me), { status: { $in: ["PLANNING", "ACTIVE", "ON_HOLD"] } }] }).select("name key ownerId memberIds").sort({ name: 1 }).limit(200).lean<{ _id: Id; name: string; key: string; ownerId: Id; memberIds?: Id[] }[]>(),
    me.role === "ADMIN" ? null : TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId"),
  ]);
  const teams = await teamModel.find({ companyId: me.companyId, status: "ACTIVE", ...(myTeams ? { _id: { $in: myTeams } } : {}) }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>();
  const tm = teams.length ? await TeamMember.find({ companyId: me.companyId, teamId: { $in: teams.map((t) => t._id) } }).select("teamId userId").lean<{ teamId: Id; userId: Id }[]>() : [];
  const active = new Set((await Membership.find({ companyId: me.companyId, status: "ACTIVE" }).distinct("userId")).map(sid));
  const ids = Array.from(new Set([...projects.flatMap((p) => [p.ownerId, ...(p.memberIds ?? [])]).map(sid), ...tm.map((x) => sid(x.userId))])).filter((x) => active.has(x));
  void User; // names come from the assignee picker; only ids are needed here

  return {
    projects: projects.map((p) => ({ id: sid(p._id), name: p.name, key: p.key, people: Array.from(new Set([sid(p.ownerId), ...(p.memberIds ?? []).map(sid)])).filter((x) => active.has(x)) })),
    teams: teams.map((t) => ({ id: sid(t._id), name: t.name, people: tm.filter((x) => sid(x.teamId) === sid(t._id) && active.has(sid(x.userId))).map((x) => sid(x.userId)) })),
    known: ids.length,
  };
}