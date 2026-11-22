import mongoose from "mongoose";
import connectDB from "../db";

import Membership from "../../model/membership.model";
import departmentModel from "../../model/department.model";
import Team from "../../model/team.model";
import Project from "../../model/project.model";
import ProjectTeam from "../../model/projectTeam.model";
import ProjectMember from "../../model/projectMember.model";
import Task from "../../model/task.model";
import ProjectEvent from "../../model/projectEvent";
import TaskEvent from "../../model/taskEvent";
import User from "../../model/user.model";

import type {
  DepartmentListItem,
  DepartmentDetail,
  UpdateDepartmentInput,
  CreateDepartmentInput

} from "../../types/department.types"

const oid = (id: string) => new mongoose.Types.ObjectId(id);

// ============================================================
// SHARED BUILDER — one department or many, same logic, so the
// card grid and the single detail page can never go out of sync.
// ============================================================

async function buildDepartmentDetails(
  companyObjectId: mongoose.Types.ObjectId,
  departments: any[],
): Promise<DepartmentDetail[]> {
  if (departments.length === 0) return [];

  const departmentIds = departments.map((d) => d._id);
  const headIds = departments.map((d) => d.headId).filter(Boolean);

  const [teams, projects, tasks, memberships, heads] = await Promise.all([
    Team.find({ companyId: companyObjectId, departmentId: { $in: departmentIds } })
      .select("name managerId memberIds departmentId")
      .lean(),
    Project.find({ companyId: companyObjectId, departmentId: { $in: departmentIds } })
      .select("title status progress budget ownerId departmentId")
      .lean(),
    Task.find({ companyId: companyObjectId, departmentId: { $in: departmentIds } })
      .select("_id status departmentId")
      .lean(),
    Membership.find({
      companyId: companyObjectId,
      departmentId: { $in: departmentIds },
      status: "ACTIVE",
    })
      .populate("userId", "name email image")
      .lean(),
    User.find({ _id: { $in: headIds } }).select("name email image").lean(),
  ]);

  const teamIds = teams.map((t) => t._id);
  const projectIds = projects.map((p) => p._id);
  const activeProjectIds = new Set(
    projects.filter((p) => p.status === "ACTIVE").map((p) => String(p._id)),
  );

  const [projectTeamLinks, projectMemberCounts, ownerUsers, projectEvents, taskEvents] =
    await Promise.all([
      ProjectTeam.find({ teamId: { $in: teamIds } }).select("teamId projectId").lean(),
      ProjectMember.aggregate([
        { $match: { projectId: { $in: projectIds } } },
        { $group: { _id: "$projectId", count: { $sum: 1 } } },
      ]),
      User.find({ _id: { $in: projects.map((p) => p.ownerId).filter(Boolean) } })
        .select("name")
        .lean(),
      ProjectEvent.find({ companyId: companyObjectId, projectId: { $in: projectIds } })
        .sort({ createdAt: -1 })
        .limit(6 * departments.length)
        .select("message type createdAt projectId")
        .lean(),
      TaskEvent.find({ companyId: companyObjectId, taskId: { $in: tasks.map((t) => t._id) } })
        .sort({ createdAt: -1 })
        .limit(6 * departments.length)
        .select("message type createdAt taskId")
        .lean(),
    ]);

  const headMap = new Map(heads.map((u) => [String(u._id), u]));
  const memberCountMap = new Map(projectMemberCounts.map((p) => [String(p._id), p.count]));
  const ownerNameMap = new Map(ownerUsers.map((u) => [String(u._id), u.name]));
  const taskDeptMap = new Map(tasks.map((t) => [String(t._id), String(t.departmentId)]));

  const teamActiveProjects = new Map<string, number>();
  for (const link of projectTeamLinks) {
    if (activeProjectIds.has(String(link.projectId))) {
      const key = String(link.teamId);
      teamActiveProjects.set(key, (teamActiveProjects.get(key) || 0) + 1);
    }
  }

  return departments.map((department) => {
    const deptId = String(department._id);

    const deptTeams = teams.filter((t) => String(t.departmentId) === deptId);
    const deptProjects = projects.filter((p) => String(p.departmentId) === deptId);
    const deptTasks = tasks.filter((t) => String(t.departmentId) === deptId);
    const deptMemberships = memberships.filter((m: any) => String(m.departmentId) === deptId);
    const deptManagers = deptMemberships.filter((m: any) => m.role === "MANAGER");
    const deptProjectIds = new Set(deptProjects.map((p) => String(p._id)));

    const teamSummaries = deptTeams.map((t) => ({
      id: String(t._id),
      name: t.name,
      managerId: t.managerId ? String(t.managerId) : null,
      managerName:
        deptManagers.find((m: any) => String(m.userId._id) === String(t.managerId))?.userId
          .name ?? null,
      members: t.memberIds?.length ?? 0,
      activeProjects: teamActiveProjects.get(String(t._id)) || 0,
    }));

    const managerSummaries = deptManagers.map((m: any) => {
      const managedTeams = deptTeams.filter((t) => String(t.managerId) === String(m.userId._id));
      const employees = managedTeams.reduce((sum, t) => sum + (t.memberIds?.length ?? 0), 0);
      return {
        id: String(m.userId._id),
        name: m.userId.name,
        email: m.userId.email,
        image: m.userId.image,
        teams: managedTeams.length,
        employees,
      };
    });

    const projectSummaries = deptProjects.map((p) => ({
      id: String(p._id),
      name: p.title,
      status: p.status,
      progress: p.progress ?? 0,
      budget: p.budget ?? 0,
      members: memberCountMap.get(String(p._id)) || 0,
      ownerName: p.ownerId ? ownerNameMap.get(String(p.ownerId)) ?? null : null,
    }));

    const statusCounts: Record<string, number> = {};
    for (const t of deptTasks) statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
    const total = deptTasks.length;
    const verified = statusCounts.VERIFIED || 0;
    const closed = statusCounts.CLOSED || 0;

    const taskStats = {
      total,
      queued: statusCounts.QUEUED || 0,
      committed: statusCounts.COMMITTED || 0,
      inFocus: statusCounts.IN_FOCUS || 0,
      paused: statusCounts.PAUSED || 0,
      proofSubmitted: statusCounts.PROOF_SUBMITTED || 0,
      verified,
      rejected: statusCounts.REJECTED || 0,
      blocked: statusCounts.BLOCKED || 0,
      closed,
      completionRate: total > 0 ? Math.round(((verified + closed) / total) * 100) : 0,
    };

    const recentActivity = [
      ...projectEvents.filter((e) => deptProjectIds.has(String(e.projectId))),
      ...taskEvents.filter((e) => taskDeptMap.get(String(e.taskId)) === deptId),
    ]
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, 6)
      .map((e) => ({
        id: String(e._id),
        message: e.message || "",
        type: e.type,
        createdAt: e.createdAt!.toISOString(),
      }));

    const head = department.headId ? headMap.get(String(department.headId)) : null;

    return {
      id: deptId,
      name: department.name,
      description: department.description || "",
      color: department.color,
      status: department.status,
      budget: department.budget ?? null,
      head: head
        ? { id: String(head._id), name: head.name, email: head.email, image: head.image }
        : null,
      totalEmployees: deptMemberships.length,
      totalManagers: deptManagers.length,
      totalTeams: deptTeams.length,
      totalProjects: deptProjects.length,
      taskStats,
      teams: teamSummaries,
      managers: managerSummaries,
      projects: projectSummaries,
      recentActivity,
      createdAt: department.createdAt?.toISOString() ?? "",
      updatedAt: department.updatedAt?.toISOString() ?? "",
    };
  });
}

// ============================================================
// LIST — every department, full real breakdown
// ============================================================

export async function listDepartments(companyId: string): Promise<DepartmentDetail[]> {
  await connectDB();
  const companyObjectId = oid(companyId);
  const departments = await departmentModel.find({ companyId: companyObjectId })
    .sort({ createdAt: -1 })
    .lean();
  return buildDepartmentDetails(companyObjectId, departments);
}

// ============================================================
// DETAIL — single department
// ============================================================

export async function getDepartmentDetail(
  companyId: string,
  departmentId: string,
): Promise<DepartmentDetail | null> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(departmentId)) return null;

  const companyObjectId = oid(companyId);
  const department = await Department.findOne({
    _id: oid(departmentId),
    companyId: companyObjectId,
  }).lean();
  if (!department) return null;

  const [detail] = await buildDepartmentDetails(companyObjectId, [department]);
  return detail ?? null;
}

// ============================================================
// CREATE / UPDATE / ARCHIVE — unchanged
// ============================================================

export async function createDepartment(
  companyId: string,
  createdByUserId: string,
  input: CreateDepartmentInput,
) {
  await connectDB();

  if (input.headId) {
    const headExists = await User.exists({ _id: input.headId, companyId: oid(companyId) });
    if (!headExists) throw new Error("headId does not belong to a user in this company");
  }

  const department = await departmentModel.create({
    companyId: oid(companyId),
    name: input.name,
    description: input.description || "",
    headId: input.headId || null,
    budget: input.budget ?? null,
    color: input.color || "#6DB2F8",
    createdBy: oid(createdByUserId),
  });

  return department.toObject();
}

export async function updateDepartment(
  companyId: string,
  departmentId: string,
  input: UpdateDepartmentInput,
) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(departmentId)) return null;

  const $set: Record<string, unknown> = {};
  if (input.name !== undefined) $set.name = input.name;
  if (input.description !== undefined) $set.description = input.description;
  if (input.headId !== undefined) $set.headId = input.headId;
  if (input.budget !== undefined) $set.budget = input.budget;
  if (input.color !== undefined) $set.color = input.color;
  if (input.status !== undefined) $set.status = input.status;

  return Department.findOneAndUpdate(
    { _id: oid(departmentId), companyId: oid(companyId) },
    { $set },
    { new: true },
  ).lean();
}

export async function archiveDepartment(companyId: string, departmentId: string) {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(departmentId)) return null;

  return Department.findOneAndUpdate(
    { _id: oid(departmentId), companyId: oid(companyId) },
    { $set: { status: "ARCHIVED" } },
    { new: true },
  ).lean();
}