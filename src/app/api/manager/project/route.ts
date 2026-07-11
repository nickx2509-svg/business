// app/api/manager/projects/route.ts
//
// GET /api/manager/projects
// Manager-scoped project list: projects the manager owns directly (ownerId)
// OR projects connected to any team the manager manages (via ProjectTeam).
//
// v2 fixes: added `tags`, and renamed/added fields to match the ProjectList
// UI component exactly (title, owner, manager, teamNames[], team, memberCount).

import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";

import Team from "../../../../model/team.model";
import Project from "../../../../model/project.model";
import ProjectTeam from "../../../../model/projectTeam.model";
import ProjectMember from "../../../../model/projectMember.model";
import Task from "../../../../model/task.model";
import Department from "../../../../model/department.model";
import User from "../../../../model/user.model";

// ------------------------------------------------------------------
// helpers
// ------------------------------------------------------------------

function toTitleCase(value?: string | null) {
  if (!value) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function formatDate(date?: Date | string | null) {
  if (!date) return "No Deadline";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatBudget(amount?: number | null) {
  if (!amount) return "$0";
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

function timeAgo(date?: Date | string | null) {
  if (!date) return "No activity yet";

  const diffMs = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;

  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

// ------------------------------------------------------------------
// GET
// ------------------------------------------------------------------

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "MANAGER") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const managerId = new mongoose.Types.ObjectId(session.user.id);

    // ----------------------------------------------------------
    // 1) Teams this manager owns -> which projects touch those teams
    // ----------------------------------------------------------
    const managerUser = await User.findById(managerId).select("name").lean();
    const managerName = managerUser?.name || "Unassigned Manager";

    const managerTeams = await Team.find({ companyId, managerId })
      .select("name")
      .lean();

    const teamIds = managerTeams.map((t) => t._id);
    const teamNameById = new Map(
      managerTeams.map((t) => [String(t._id), t.name]),
    );

    const projectTeams = await ProjectTeam.find({
      teamId: { $in: teamIds },
    })
      .select("projectId teamId")
      .lean();

    const teamProjectIds = projectTeams.map((pt) => pt.projectId);

    const teamNamesByProject = new Map<string, string[]>();
    for (const pt of projectTeams) {
      const key = String(pt.projectId);
      const name = teamNameById.get(String(pt.teamId));
      if (!name) continue;
      const list = teamNamesByProject.get(key) || [];
      list.push(name);
      teamNamesByProject.set(key, list);
    }

    // ----------------------------------------------------------
    // 2) Projects: owned directly by the manager OR linked via their teams
    // ----------------------------------------------------------
    const projects = await Project.find({
      companyId,
      approvalStatus: "APPROVED",
      isArchived: false,
      $or: [{ ownerId: managerId }, { _id: { $in: teamProjectIds } }],
    })
      .select(
        "title description priority status budget endDate createdAt updatedAt departmentId department tags ownerId",
      )
      .sort({ createdAt: -1 })
      .lean();

    if (!projects.length) {
      return NextResponse.json({ projects: [] });
    }

    // ----------------------------------------------------------
    // 3) Departments + Owners — queried directly, not just via populate
    // ----------------------------------------------------------
    const departmentIds = [
      ...new Set(projects.map((p) => p.departmentId).filter(Boolean)),
    ];

    const ownerIds = [
      ...new Set(
        projects
          .map((p) => p.ownerId)
          .filter(Boolean)
          .map(String),
      ),
    ];

    const [departments, owners] = await Promise.all([
      departmentIds.length
        ? Department.find({ _id: { $in: departmentIds } })
            .select("name")
            .lean()
        : Promise.resolve([]),
      ownerIds.length
        ? User.find({ _id: { $in: ownerIds } })
            .select("name")
            .lean()
        : Promise.resolve([]),
    ]);

    const departmentNameById = new Map(
      departments.map((d) => [String(d._id), d.name]),
    );
    const ownerNameById = new Map(owners.map((o) => [String(o._id), o.name]));

    // ----------------------------------------------------------
    // 4) Per-project task + member stats
    // ----------------------------------------------------------
    const data = await Promise.all(
      projects.map(async (project) => {
        const key = String(project._id);

        const [
          totalTasks,
          completedTasks,
          activeTasks,
          blockedTasks,
          memberCount,
          lastTask,
        ] = await Promise.all([
          Task.countDocuments({ companyId, projectId: project._id }),
          Task.countDocuments({
            companyId,
            projectId: project._id,
            status: { $in: ["VERIFIED", "CLOSED"] },
          }),
          Task.countDocuments({
            companyId,
            projectId: project._id,
            status: {
              $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
            },
          }),
          Task.countDocuments({
            companyId,
            projectId: project._id,
            status: "BLOCKED",
          }),
          ProjectMember.countDocuments({ projectId: project._id }),
          Task.findOne({ companyId, projectId: project._id })
            .sort({ lastActivityAt: -1 })
            .select("lastActivityAt")
            .lean(),
        ]);

        const progress =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        let risk = "Low";
        if (blockedTasks >= 10) risk = "High";
        else if (blockedTasks >= 3) risk = "Medium";

        const teamNames = teamNamesByProject.get(key) || [];

        return {
          id: project._id,
          title: project.title,
          description: project.description,
          tags: project.tags || [],

          owner: ownerNameById.get(String(project.ownerId)) || "Unassigned",
          manager: managerName,

          department:
            departmentNameById.get(String(project.departmentId)) ||
            project.department ||
            "Unassigned",

          teamNames,
          team: teamNames.length ? teamNames.join(", ") : "No Team",

          priority: toTitleCase(project.priority),
          status: toTitleCase(project.status),
          progress,

          memberCount,

          totalTasks,
          completedTasks,
          activeTasks,
          blockedTasks,

          budget: formatBudget(project.budget),

          dueDate: formatDate(project.endDate),
          createdAt: formatDate(project.createdAt),
          lastUpdate: timeAgo(lastTask?.lastActivityAt || project.updatedAt),

          risk,
        };
      }),
    );

    return NextResponse.json({ projects: data }, { status: 200 });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
