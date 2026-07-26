// app/api/admin/people/route.ts
//
// GET /api/admin/people
// Company-wide people list for the admin surface. Returns EMPLOYEE and
// MANAGER records in the exact shape PeopleRow.tsx's `Person` union expects.

import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";

import User from "../../../../model/user.model";
import Membership from "../../../../model/membership.model";
import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";
import Project from "../../../../model/project.model";
import ProjectMember from "../../../../model/projectMember.model";
import Task from "../../../../model/task.model";
import departmentModel from "../../../../model/department.model";

void departmentModel;
void User;

// ------------------------------------------------------------------
// constants + helpers
// ------------------------------------------------------------------

const ACTIVE_STATUSES = ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"];
const COMPLETED_STATUSES = ["VERIFIED", "CLOSED"];
const WORKLOAD_CAPACITY = 8; // tasks considered "full load"

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function minutesToLabel(mins: number) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function formatDate(date?: Date | string | null) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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

function toTitleCase(value?: string | null) {
  if (!value) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function computeExecutionHealth(
  productivity: number,
  blockedTasks: number,
  pendingReview: number,
) {
  if (blockedTasks > 3) return "Critical";
  if (blockedTasks > 0 || pendingReview > 3 || productivity < 60)
    return "Watch";
  return "Healthy";
}

function computeQuality(ratedAvg: number | null, productivity: number) {
  if (ratedAvg !== null) return Math.round(ratedAvg * 19); // 1-5 scale -> ~0-95
  if (productivity >= 90) return 95;
  if (productivity >= 75) return 88;
  if (productivity >= 50) return 75;
  return 60;
}

function activityLine(status?: string, title?: string) {
  const t = title || "a task";
  switch (status?.toUpperCase()) {
    case "VERIFIED":
    case "CLOSED":
      return `Completed ${t}`;
    case "PROOF_SUBMITTED":
      return `Submitted ${t}`;
    case "BLOCKED":
      return `Flagged a blocker on ${t}`;
    case "IN_FOCUS":
      return `Started working on ${t}`;
    case "COMMITTED":
      return `Committed to ${t}`;
    default:
      return `Updated ${t}`;
  }
}

/* project status text for a specific person's assignment, derived from
   their own tasks on that project rather than the project's overall status */
function assignmentStatus(userTasksOnProject: any[], projectStatus?: string) {
  if (userTasksOnProject.some((t) => t.status === "IN_FOCUS")) return "Working";
  if (userTasksOnProject.some((t) => t.status === "PROOF_SUBMITTED"))
    return "Review";
  if (projectStatus === "DRAFT") return "Planning";
  if (userTasksOnProject.some((t) => t.status === "BLOCKED")) return "Blocked";
  return "Active";
}

// ------------------------------------------------------------------
// GET
// ------------------------------------------------------------------

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();
    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    // ----------------------------------------------------------
    // 1) Memberships (the people) + their user/department info
    // ----------------------------------------------------------
    const memberships = await Membership.find({
      companyId,
      status: "ACTIVE",
    })
      .populate({ path: "userId", select: "name email image createdAt" })
      .populate({ path: "departmentId", select: "name" })
      .lean();

    if (!memberships.length) {
      return NextResponse.json({ people: [] }, { status: 200 });
    }

    const userIds = memberships.map((m: any) => m.userId?._id).filter(Boolean);

    // ----------------------------------------------------------
    // 2) Teams, team memberships, projects, project memberships, tasks
    // ----------------------------------------------------------
    const [teams, teamMembers, projects, projectMembers, tasks, firstAdmin] =
      await Promise.all([
        Team.find({ companyId }).select("name managerId status").lean(),
        TeamMember.find({ companyId, userId: { $in: userIds } })
          .select("userId teamId")
          .lean(),
        Project.find({ companyId }).select("title status ownerId").lean(),
        ProjectMember.find({ userId: { $in: userIds } })
          .select("userId projectId")
          .lean(),
        Task.find({
          companyId,
          assignedToUserId: { $in: userIds },
          isArchived: { $ne: true },
        })
          .select(
            "assignedToUserId title status projectId qualityRating actualMinutes lastActivityAt updatedAt",
          )
          .lean(),
        Membership.findOne({ companyId, role: "ADMIN" })
          .populate({ path: "userId", select: "name" })
          .lean(),
      ]);

    const teamMap = new Map(teams.map((t: any) => [String(t._id), t]));
    const projectMap = new Map(projects.map((p: any) => [String(p._id), p]));
    const membershipByUser = new Map(
      memberships.map((m: any) => [String(m.userId._id), m]),
    );

    // team assignments per user (all teams they belong to)
    const teamsByUser = new Map<string, any[]>();
    for (const tm of teamMembers) {
      const key = String(tm.userId);
      const team = teamMap.get(String(tm.teamId));
      if (!team) continue;
      const list = teamsByUser.get(key) || [];
      list.push(team);
      teamsByUser.set(key, list);
    }

    // teams each user manages
    const ownedTeamsByManager = new Map<string, any[]>();
    for (const team of teams as any[]) {
      const key = String(team.managerId);
      const list = ownedTeamsByManager.get(key) || [];
      list.push(team);
      ownedTeamsByManager.set(key, list);
    }

    // project assignments per user (direct ProjectMember rows)
    const projectsByUser = new Map<string, any[]>();
    for (const pm of projectMembers) {
      const key = String(pm.userId);
      const project = projectMap.get(String(pm.projectId));
      if (!project) continue;
      const list = projectsByUser.get(key) || [];
      list.push(project);
      projectsByUser.set(key, list);
    }

    // projects each user owns
    const ownedProjectsByOwner = new Map<string, any[]>();
    for (const project of projects as any[]) {
      const key = String(project.ownerId);
      const list = ownedProjectsByOwner.get(key) || [];
      list.push(project);
      ownedProjectsByOwner.set(key, list);
    }

    // tasks per user
    const tasksByUser = new Map<string, any[]>();
    for (const task of tasks) {
      if (!task.assignedToUserId) continue;
      const key = String(task.assignedToUserId);
      const list = tasksByUser.get(key) || [];
      list.push(task);
      tasksByUser.set(key, list);
    }

    // member counts per team (for a manager's direct reports)
    const memberCountByTeam = new Map<string, number>();
    for (const tm of teamMembers) {
      const key = String(tm.teamId);
      memberCountByTeam.set(key, (memberCountByTeam.get(key) || 0) + 1);
    }

    // all TeamMembers company-wide, needed to compute a manager's
    // "pending approvals" across their whole team, not just this user's own tasks
    const allTeamMembers = await TeamMember.find({ companyId })
      .select("userId teamId")
      .lean();
    const teamMemberUserIdsByTeam = new Map<string, string[]>();
    for (const tm of allTeamMembers) {
      const key = String(tm.teamId);
      const list = teamMemberUserIdsByTeam.get(key) || [];
      list.push(String(tm.userId));
      teamMemberUserIdsByTeam.set(key, list);
    }
    const allTasksByUser = new Map<string, any[]>();
    const allCompanyTasks = await Task.find({
      companyId,
      isArchived: { $ne: true },
    })
      .select("assignedToUserId status")
      .lean();
    for (const t of allCompanyTasks) {
      if (!t.assignedToUserId) continue;
      const key = String(t.assignedToUserId);
      const list = allTasksByUser.get(key) || [];
      list.push(t);
      allTasksByUser.set(key, list);
    }

    const today = startOfToday();
    const weekAgo = daysAgo(7);
    const fallbackAdminName =
      (firstAdmin as any)?.userId?.name || "Company Admin";

    // ----------------------------------------------------------
    // 3) Build each person record
    // ----------------------------------------------------------
    const people = memberships.map((membership: any, index: number) => {
      const user = membership.userId;
      const key = String(user._id);
      const role = membership.role === "MANAGER" ? "MANAGER" : "EMPLOYEE"; // ADMIN excluded below if needed
      const userTasks = tasksByUser.get(key) || [];

      const totalTasks = userTasks.length;
      const completedTasks = userTasks.filter((t) =>
        COMPLETED_STATUSES.includes(t.status),
      ).length;
      const activeTasks = userTasks.filter((t) =>
        ACTIVE_STATUSES.includes(t.status),
      ).length;
      const blockedTasks = userTasks.filter(
        (t) => t.status === "BLOCKED",
      ).length;
      const pendingReview = userTasks.filter(
        (t) => t.status === "PROOF_SUBMITTED",
      ).length;

      const activeTask = userTasks.find((t) => t.status === "IN_FOCUS");
      const currentTask = activeTask?.title || null;
      const currentProject = activeTask?.projectId
        ? (projectMap.get(String(activeTask.projectId)) as any)?.title || null
        : null;

      const productivity =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      const ratedTasks = userTasks.filter(
        (t) => typeof t.qualityRating === "number",
      );
      const ratedAvg = ratedTasks.length
        ? ratedTasks.reduce((s, t) => s + t.qualityRating, 0) /
          ratedTasks.length
        : null;
      const quality = computeQuality(ratedAvg, productivity);

      const workload = Math.min(
        100,
        Math.round((activeTasks / WORKLOAD_CAPACITY) * 100),
      );
      const executionHealth = computeExecutionHealth(
        productivity,
        blockedTasks,
        pendingReview,
      );

      const lastActiveTask = [...userTasks].sort(
        (a, b) =>
          new Date(b.lastActivityAt || b.updatedAt).getTime() -
          new Date(a.lastActivityAt || a.updatedAt).getTime(),
      )[0];
      const lastActive = timeAgo(
        lastActiveTask?.lastActivityAt || lastActiveTask?.updatedAt,
      );

      const focusTodayMinutes = userTasks
        .filter(
          (t) =>
            (t.lastActivityAt || t.updatedAt) &&
            new Date(t.lastActivityAt || t.updatedAt) >= today,
        )
        .reduce((s, t) => s + (t.actualMinutes || 0), 0);
      const focusWeekMinutes = userTasks
        .filter(
          (t) =>
            (t.lastActivityAt || t.updatedAt) &&
            new Date(t.lastActivityAt || t.updatedAt) >= weekAgo,
        )
        .reduce((s, t) => s + (t.actualMinutes || 0), 0);

      const recentActivity = [...userTasks]
        .sort(
          (a, b) =>
            new Date(b.lastActivityAt || b.updatedAt).getTime() -
            new Date(a.lastActivityAt || a.updatedAt).getTime(),
        )
        .slice(0, 5)
        .map((t) => activityLine(t.status, t.title));

      // status: derived, since Membership doesn't track online/away directly
      let status = "ACTIVE";
      if (blockedTasks > 0) status = "AWAY";
      else if (activeTask) status = "ACTIVE";

      const employeeId =
        role === "MANAGER"
          ? `MGR-${String(index + 1).padStart(3, "0")}`
          : `EMP-${String(index + 1).padStart(3, "0")}`;

      const base = {
        id: key,
        name: user.name,
        email: user.email,
        avatar: user.image || "/avatars/default.png",
        employeeId,
        globalJobTitle: membership.jobTitle || "—",
        department: membership.departmentId?.name || "Unassigned",
        joinedAt: formatDate(membership.createdAt || user.createdAt),
        status,
        executionHealth,
        lastActive,
        productivity,
        quality,
        workload,
        totalTasks,
        completedTasks,
        activeTasks,
        blockedTasks,
        pendingReview,
        focusToday: minutesToLabel(focusTodayMinutes),
        focusWeek: minutesToLabel(focusWeekMinutes),
        currentTask,
        currentProject,
        recentActivity,
      };

      if (role === "MANAGER") {
        const ownedTeams = (ownedTeamsByManager.get(key) || []).map(
          (t: any) => ({
            team: t.name,
            role: membership.jobTitle || "Manager",
          }),
        );
        const ownedProjectsRaw = ownedProjectsByOwner.get(key) || [];
        const ownedProjects = ownedProjectsRaw.map((p: any) => ({
          project: p.title,
          status: toTitleCase(p.status),
        }));

        const directReports = (ownedTeamsByManager.get(key) || []).reduce(
          (sum: number, t: any) =>
            sum + (memberCountByTeam.get(String(t._id)) || 0),
          0,
        );

        const activeProjects = ownedProjectsRaw.filter(
          (p: any) => p.status === "ACTIVE",
        ).length;

        // pending approvals: PROOF_SUBMITTED tasks from every member of
        // every team this person manages (i.e. work awaiting their sign-off)
        // NOTE: adjust the status filter if "approval" means something
        // more specific in your workflow (e.g. a separate QUEUED->approve step)
        let pendingApprovals = 0;
        for (const t of ownedTeamsByManager.get(key) || []) {
          const memberIds = teamMemberUserIdsByTeam.get(String(t._id)) || [];
          for (const uid of memberIds) {
            const uTasks = allTasksByUser.get(uid) || [];
            pendingApprovals += uTasks.filter(
              (task) => task.status === "PROOF_SUBMITTED",
            ).length;
          }
        }

        return {
          ...base,
          role: "MANAGER",
          manager: {
            name: fallbackAdminName,
            role: "Director",
          }, // NOTE: no reporting-hierarchy field on Membership yet
          ownedTeams,
          ownedProjects,
          directReports,
          activeProjects,
          pendingApprovals,
        };
      }

      // EMPLOYEE
      const userTeams = teamsByUser.get(key) || [];
      const teamAssignments = userTeams.map((t: any) => ({
        team: t.name,
        role: membership.jobTitle || "Member",
      }));

      // reporting manager: manager of the first team this person is on
      let manager = { name: fallbackAdminName, role: "Director" };
      if (userTeams.length > 0) {
        const managerId = String(userTeams[0].managerId);
        const managerMembership = membershipByUser.get(managerId);
        if (managerMembership) {
          manager = {
            name: managerMembership.userId.name,
            role: managerMembership.jobTitle || "Manager",
          };
        }
      }

      const userProjects = projectsByUser.get(key) || [];
      const projectAssignments = userProjects.map((p: any) => {
        const userTasksOnProject = userTasks.filter(
          (t) => String(t.projectId) === String(p._id),
        );
        return {
          project: p.title,
          status: assignmentStatus(userTasksOnProject, p.status),
        };
      });

      return {
        ...base,
        role: "EMPLOYEE",
        manager,
        teamAssignments,
        projectAssignments,
      };
    });

    return NextResponse.json({ people }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/admin/people] error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
