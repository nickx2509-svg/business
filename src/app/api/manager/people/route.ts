// app/api/manager/people/route.ts
//
// GET /api/manager/people
// Manager-scoped: only members of teams THIS manager owns.
// Shaped to match ManagerPeopleList.tsx's `Person` interface exactly.

import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";

import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";
import User from "../../../../model/user.model";
import Membership from "../../../../model/membership.model";
import Task from "../../../../model/task.model";
import Project from "../../../../model/project.model";
import ProjectMember from "../../../../model/projectMember.model";

// ------------------------------------------------------------------
// helpers
// ------------------------------------------------------------------

const ACTIVE_STATUSES = ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"];
const COMPLETED_STATUSES = ["VERIFIED", "CLOSED"];
const WORKLOAD_CAPACITY = 8;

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

function computeExecutionHealth(
  productivity: number,
  blockedTasks: number,
  pendingReview: number,
) {
  if (blockedTasks > 3) return "At Risk";
  if (blockedTasks > 0 || pendingReview > 3 || productivity < 60)
    return "Watch";
  return "Healthy";
}
function computeQuality(ratedAvg: number | null, productivity: number) {
  if (ratedAvg !== null) return Math.round(ratedAvg * 19);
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

    const { id: managerId, companyId, role } = session.user;

    if (role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const companyObjectId = new mongoose.Types.ObjectId(companyId);
    const managerObjectId = new mongoose.Types.ObjectId(managerId);

    // ----------------------------------------------------------
    // 1) Teams this manager owns
    // ----------------------------------------------------------
    const teams = await Team.find({
      companyId: companyObjectId,
      managerId: managerObjectId,
      status: "ACTIVE",
    }).lean();

    if (!teams.length) {
      return NextResponse.json({ people: [] }, { status: 200 });
    }

    const teamIds = teams.map((t) => t._id);
    const teamMap = new Map(teams.map((t) => [String(t._id), t]));

    // ----------------------------------------------------------
    // 2) Members belonging to those teams
    // ----------------------------------------------------------
    const teamMembers = await TeamMember.find({
      companyId: companyObjectId,
      teamId: { $in: teamIds },
    }).lean();

    const userIds = [
      ...new Set(teamMembers.map((tm) => String(tm.userId))),
    ].map((id) => new mongoose.Types.ObjectId(id));

    if (!userIds.length) {
      return NextResponse.json({ people: [] }, { status: 200 });
    }

    // team assignments per user (only within this manager's teams)
    const teamsByUser = new Map<string, any[]>();
    for (const tm of teamMembers) {
      const key = String(tm.userId);
      const team = teamMap.get(String(tm.teamId));
      if (!team) continue;
      const list = teamsByUser.get(key) || [];
      list.push(team);
      teamsByUser.set(key, list);
    }

    // ----------------------------------------------------------
    // 3) Users / Memberships / Tasks / Projects / ProjectMembers
    // ----------------------------------------------------------
    const [users, memberships, tasks, projects, projectMembers] =
      await Promise.all([
        User.find({ _id: { $in: userIds }, companyId: companyObjectId })
          .select("name email image createdAt")
          .lean(),

        Membership.find({
          userId: { $in: userIds },
          companyId: companyObjectId,
        })
          .populate({ path: "departmentId", select: "name" })
          .lean(),

        Task.find({
          companyId: companyObjectId,
          assignedToUserId: { $in: userIds },
          isArchived: { $ne: true },
        })
          .select(
            "assignedToUserId title status projectId qualityRating actualMinutes lastActivityAt updatedAt",
          )
          .lean(),

        Project.find({ companyId: companyObjectId })
          .select("title status")
          .lean(),

        ProjectMember.find({ userId: { $in: userIds } })
          .select("userId projectId")
          .lean(),
      ]);

    const membershipByUser = new Map(
      memberships.map((m) => [String(m.userId), m]),
    );
    const projectMap = new Map(projects.map((p) => [String(p._id), p]));

    const tasksByUser = new Map<string, any[]>();
    for (const task of tasks) {
      if (!task.assignedToUserId) continue;
      const key = String(task.assignedToUserId);
      const list = tasksByUser.get(key) || [];
      list.push(task);
      tasksByUser.set(key, list);
    }

    const projectsByUser = new Map<string, any[]>();
    for (const pm of projectMembers) {
      const key = String(pm.userId);
      const project = projectMap.get(String(pm.projectId));
      if (!project) continue;
      const list = projectsByUser.get(key) || [];
      list.push(project);
      projectsByUser.set(key, list);
    }

    const today = startOfToday();
    const weekAgo = daysAgo(7);

    // ----------------------------------------------------------
    // 4) Build response per person
    // ----------------------------------------------------------
    const people = users.map((user, index) => {
      const key = String(user._id);
      const membership = membershipByUser.get(key);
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
      const pendingReviews = userTasks.filter(
        (t) => t.status === "PROOF_SUBMITTED",
      ).length;
      // NOTE: no distinct "approval" task state on your schema — using
      // QUEUED (committed but not yet started) as a stand-in for work
      // awaiting the manager's go-ahead. Swap this for a real status if
      // your workflow tracks approvals separately from review.
      const pendingApprovals = userTasks.filter(
        (t) => t.status === "QUEUED",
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
        pendingReviews,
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

      let status = "ACTIVE";
      if (blockedTasks > 0) status = "AWAY";
      else if (workload >= 85) status = "BUSY";

      const teamAssignments = (teamsByUser.get(key) || []).map((t: any) => ({
        team: t.name,
        role: membership?.jobTitle || "Member",
      }));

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
        id: String(user._id),
        name: user.name,
        email: user.email,
        avatar: user.image || "/avatars/default.png",
        employeeId: `EMP-${String(index + 1).padStart(3, "0")}`,
        role: membership?.role || "EMPLOYEE",
        globalJobTitle: membership?.jobTitle || "—",
        department: (membership as any)?.departmentId?.name || "Unassigned",
        status,
        executionHealth,

        recentActivity,
        teamAssignments,
        projectAssignments,

        productivity,
        quality,
        workload,

        totalTasks,
        completedTasks,
        activeTasks,
        blockedTasks,
        pendingReviews,
        pendingApprovals,

        focusToday: minutesToLabel(focusTodayMinutes),
        focusWeek: minutesToLabel(focusWeekMinutes),

        currentTask,
        currentProject,

        lastActive,
        joinedAt: formatDate(membership?.createdAt || user.createdAt),
      };
    });

    return NextResponse.json({ people }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/manager/people] error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
