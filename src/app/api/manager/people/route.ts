// app/api/manager/people/route.ts
//
// GET /api/manager/people
// Manager-scoped: only members of teams THIS manager owns.
//
// FIX vs previous version: we no longer rely on `.populate("projectId")`.
// Any model that's imported only for populate (never called directly) can
// get tree-shaken out of the bundle by Next.js/SWC, which means its schema
// never registers -> MissingSchemaError at runtime. Instead we query
// Project directly (same pattern as your Admin route) and join in memory.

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
import Department from "../../../../model/department.model";

// ------------------------------------------------------------------
// helpers
// ------------------------------------------------------------------
console.log("Department model:", Department.modelName);

const ACTIVE_STATUSES = ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"];
const COMPLETED_STATUSES = ["VERIFIED", "CLOSED"];
const WORKLOAD_CAPACITY = 8;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function minutesToLabel(mins: number) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function computeExecutionHealth(
  productivity: number,
  blockedTasks: number,
  pendingReview: number,
) {
  if (blockedTasks > 3) return "Critical";
  if (blockedTasks > 0 || pendingReview > 3 || productivity < 60)
    return "Watch";
  return "Good";
}

function computeQuality(ratedAvg: number | null, productivity: number) {
  // real signal wins if we have it, otherwise fall back to a productivity-based estimate
  if (ratedAvg !== null) return Math.round(ratedAvg);
  if (productivity >= 90) return 95;
  if (productivity >= 75) return 88;
  if (productivity >= 50) return 75;
  return 60;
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
      return NextResponse.json({ people: [] });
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
      return NextResponse.json({ people: [] });
    }

    // team names per user (a user can sit on more than one of the manager's teams)
    const teamsByUser = new Map<string, string[]>();
    for (const tm of teamMembers) {
      const key = String(tm.userId);
      const team = teamMap.get(String(tm.teamId));
      if (!team) continue;
      const list = teamsByUser.get(key) || [];
      list.push(team.name);
      teamsByUser.set(key, list);
    }

    // ----------------------------------------------------------
    // 3) Users / Memberships / Tasks / Projects — all queried directly
    //    (no populate(), so no tree-shaking risk)
    // ----------------------------------------------------------
    const [users, memberships, tasks, projects] = await Promise.all([
      User.find({ _id: { $in: userIds }, companyId: companyObjectId })
        .select("name email image createdAt")
        .lean(),

      Membership.find({ userId: { $in: userIds }, companyId: companyObjectId })
        .populate({ path: "departmentId", select: "name" })
        .lean(),

      Task.find({
        companyId: companyObjectId,
        assignedToUserId: { $in: userIds },
        isArchived: { $ne: true },
      })
        .select(
          "assignedToUserId title status projectId qualityRating actualMinutes updatedAt lastActivityAt",
        )
        .lean(),

      Project.find({ companyId: companyObjectId }).select("title").lean(),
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

    const today = startOfToday();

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
      const pendingTasks = userTasks.filter((t) =>
        ACTIVE_STATUSES.includes(t.status),
      ).length;
      const blockedTasks = userTasks.filter(
        (t) => t.status === "BLOCKED",
      ).length;
      const pendingReview = userTasks.filter(
        (t) => t.status === "PROOF_SUBMITTED",
      ).length;

      const activeTask = userTasks.find((t) => t.status === "IN_FOCUS");
      const currentTask = activeTask?.title || "-";
      const currentProject = activeTask?.projectId
        ? projectMap.get(String(activeTask.projectId))?.title || "-"
        : "-";

      const projectTitles = Array.from(
        new Set(
          userTasks
            .map((t) =>
              t.projectId ? projectMap.get(String(t.projectId))?.title : null,
            )
            .filter(Boolean),
        ),
      );

      const productivity =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      const ratedTasks = userTasks.filter(
        (t) => typeof t.qualityRating === "number",
      );
      const ratedAvg = ratedTasks.length
        ? ratedTasks.reduce((sum, t) => sum + t.qualityRating, 0) /
          ratedTasks.length
        : null;
      const quality = computeQuality(ratedAvg, productivity);

      const workload = Math.min(
        100,
        Math.round((pendingTasks / WORKLOAD_CAPACITY) * 100),
      );
      const executionHealth = computeExecutionHealth(
        productivity,
        blockedTasks,
        pendingReview,
      );

      const focusMinutesToday = userTasks
        .filter((t) => t.updatedAt && new Date(t.updatedAt) >= today)
        .reduce((sum, t) => sum + (t.actualMinutes || 0), 0);
      const focusToday = minutesToLabel(focusMinutesToday);

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.image || "/avatars/default.png",

        role: membership?.role || "EMPLOYEE",
        jobTitle: membership?.jobTitle || "-",
        employeeId: `EMP-${String(index + 1).padStart(3, "0")}`,

        department: (membership as any)?.departmentId?.name || "-",
        teams: teamsByUser.get(key) || [],

        projects: projectTitles,
        currentProject,
        currentTask,

        status: membership?.status === "ACTIVE" ? "ACTIVE" : "INVITED",
        joinedAt: membership?.createdAt || user.createdAt,

        // computed
        quality,
        productivity,
        workload,
        executionHealth,
        focusToday,

        // counters
        totalTasks,
        completedTasks,
        pendingTasks,
        blockedTasks,
        pendingReview,
      };
    });

    return NextResponse.json({ people });
  } catch (error) {
    console.error("[GET /api/manager/people] error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
