// app/api/manager/project/route.ts
//
// GET /api/manager/project
// Manager-scoped project list: projects the manager owns directly (ownerId)
// OR projects connected to any team the manager manages (via project.teamIds).
// Shaped to match ProjectList.tsx's `Project` interface exactly.

import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";

import Team from "../../../../model/team.model";
import Project from "../../../../model/project.model";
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

/* project.health (HEALTHY / AT_RISK / CRITICAL) -> UI's projectHealth shape */
function getHealthFromField(health?: string) {
  switch (health?.toUpperCase()) {
    case "HEALTHY":
      return {
        status: "Healthy",
        message:
          "Development is progressing on schedule with no critical blockers.",
      };
    case "AT_RISK":
      return {
        status: "At Risk",
        message: "This project has blockers that need attention.",
      };
    case "CRITICAL":
      return {
        status: "At Risk",
        message: "Critical issues are actively blocking delivery.",
      };
    default:
      return {
        status: "Healthy",
        message: "No health concerns reported.",
      };
  }
}

/* Task.status -> a coarse activity type label for the feed */
function activityTypeFromStatus(status?: string) {
  switch (status?.toUpperCase()) {
    case "VERIFIED":
    case "CLOSED":
      return "TASK_COMPLETED";
    case "PROOF_SUBMITTED":
      return "APPROVAL";
    case "BLOCKED":
      return "BUG_FIXED";
    default:
      return "TASK_ASSIGNED";
  }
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
    // 1) Teams this manager manages -> team ids + name lookup
    // ----------------------------------------------------------
    const managerUser = await User.findById(managerId).select("name").lean();
    const managerName = managerUser?.name || "Unassigned Manager";

    const managerTeams = await Team.find({ companyId, managerId })
      .select("name")
      .lean();

    const managerTeamIds = managerTeams.map((t) => t._id);
    const managerTeamIdSet = new Set(managerTeamIds.map(String));

    // ----------------------------------------------------------
    // 2) Projects: owned directly by the manager OR linked via project.teamIds
    // ----------------------------------------------------------
    const projects = await Project.find({
      companyId,
      approvalStatus: "APPROVED",
      isArchived: false,
      $or: [{ ownerId: managerId }, { teamIds: { $in: managerTeamIds } }],
    })
      .select(
        "title description priority status health budget startDate endDate createdAt updatedAt departmentId department tags ownerId teamIds",
      )
      .sort({ createdAt: -1 })
      .lean();

    if (!projects.length) {
      return NextResponse.json({ projects: [] }, { status: 200 });
    }

    // ----------------------------------------------------------
    // 3) Departments + all connected team names, batched
    // ----------------------------------------------------------
    const departmentIds = [
      ...new Set(projects.map((p) => p.departmentId).filter(Boolean)),
    ];

    const allTeamIds = [
      ...new Set(projects.flatMap((p) => (p.teamIds || []).map(String))),
    ];

    const [departments, allTeams] = await Promise.all([
      departmentIds.length
        ? Department.find({ _id: { $in: departmentIds } })
            .select("name")
            .lean()
        : Promise.resolve([]),
      allTeamIds.length
        ? Team.find({ _id: { $in: allTeamIds } })
            .select("name managerId")
            .lean()
        : Promise.resolve([]),
    ]);

    const departmentNameById = new Map(
      departments.map((d) => [String(d._id), d.name]),
    );
    const teamById = new Map(allTeams.map((t) => [String(t._id), t]));

    // ----------------------------------------------------------
    // 4) Per-project task + member stats
    // ----------------------------------------------------------
    const data = await Promise.all(
      projects.map(async (project) => {
        const projectId = project._id;

        const [
          totalTasks,
          completedTasks,
          activeTasks,
          blockedTasks,
          pendingApprovals,
          pendingReviews,
          lastTask,
        ] = await Promise.all([
          Task.countDocuments({ companyId, projectId }),
          Task.countDocuments({
            companyId,
            projectId,
            status: { $in: ["VERIFIED", "CLOSED"] },
          }),
          Task.countDocuments({
            companyId,
            projectId,
            status: {
              $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
            },
          }),
          Task.countDocuments({
            companyId,
            projectId,
            status: "BLOCKED",
          }),
          // NOTE: adjust these status strings to match your real Task enum
          Task.countDocuments({
            companyId,
            projectId,
            status: "PENDING_APPROVAL",
          }),
          Task.countDocuments({
            companyId,
            projectId,
            status: "IN_REVIEW",
          }),
          Task.findOne({ companyId, projectId })
            .sort({ lastActivityAt: -1 })
            .select("lastActivityAt")
            .lean(),
        ]);

        const progress =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        const completionRate = progress;

        let risk = "Low";
        if (blockedTasks >= 10) risk = "High";
        else if (blockedTasks >= 3) risk = "Medium";

        /* weekly velocity: tasks completed in the last 7 days */
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const weeklyVelocity = await Task.countDocuments({
          companyId,
          projectId,
          status: { $in: ["VERIFIED", "CLOSED"] },
          lastActivityAt: { $gte: sevenDaysAgo },
        });

        /* focus today: sum of actualMinutes logged today, on this project */
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayTasks = await Task.find({
          companyId,
          projectId,
          lastActivityAt: { $gte: today },
        }).select("actualMinutes");

        const todayMinutes = todayTasks.reduce(
          (sum, t) => sum + (t.actualMinutes || 0),
          0,
        );
        const focusToday = `${Math.round(todayMinutes / 60)}h`;

        /* members: via ProjectMember, joined to User */
        const projectMembers = await ProjectMember.find({ projectId })
          .populate({ path: "userId", select: "name role title" })
          .lean();

        const memberCount = projectMembers.length;

        const memberStats = await Promise.all(
          projectMembers.map(async (pm: any) => {
            const userId = pm.userId?._id;

            const [memberTotal, memberCompleted, currentTask] =
              await Promise.all([
                Task.countDocuments({
                  companyId,
                  projectId,
                  assignedToUserId: userId,
                }),
                Task.countDocuments({
                  companyId,
                  projectId,
                  assignedToUserId: userId,
                  status: { $in: ["VERIFIED", "CLOSED"] },
                }),
                Task.findOne({
                  companyId,
                  projectId,
                  assignedToUserId: userId,
                  status: { $nin: ["VERIFIED", "CLOSED"] },
                })
                  .sort({ lastActivityAt: -1 })
                  .select("title")
                  .lean(),
              ]);

            return {
              name: pm.userId?.name ?? "Unknown",
              role: pm.userId?.title ?? pm.userId?.role ?? "Member",
              completedTasks: memberCompleted,
              totalTasks: memberTotal,
              completionRate:
                memberTotal === 0
                  ? 0
                  : Math.round((memberCompleted / memberTotal) * 100),
              currentTask: currentTask?.title ?? null,
              progress:
                memberTotal === 0
                  ? 0
                  : Math.round((memberCompleted / memberTotal) * 100),
            };
          }),
        );

        const rankedMembers = [...memberStats]
          .filter((m) => m.totalTasks > 0)
          .sort((a, b) => b.completionRate - a.completionRate);

        const topPerformer = rankedMembers[0] ??
          memberStats[0] ?? {
            name: "N/A",
            role: "N/A",
            completedTasks: 0,
            completionRate: 0,
          };

        const membersPreview = memberStats.slice(0, 5).map((m) => ({
          name: m.name,
          role: m.role,
          currentTask: m.currentTask ?? undefined,
          progress: m.progress,
        }));

        /* recent activity: last 5 tasks touched on this project */
        const recentTasks = await Task.find({ companyId, projectId })
          .sort({ lastActivityAt: -1 })
          .limit(5)
          .populate({ path: "assignedToUserId", select: "name" })
          .select("title status lastActivityAt assignedToUserId")
          .lean();

        const recentActivity = recentTasks.map((t: any) => ({
          type: activityTypeFromStatus(t.status),
          user: t.assignedToUserId?.name ?? "Unassigned",
          action:
            t.status === "VERIFIED" || t.status === "CLOSED"
              ? "completed"
              : t.status === "BLOCKED"
                ? "flagged a blocker on"
                : "updated",
          target: t.title ?? "Untitled Task",
          time: timeAgo(t.lastActivityAt),
        }));

        const activityCount = await Task.countDocuments({
          companyId,
          projectId,
          lastActivityAt: { $ne: null },
        });

        /* connected teams: names of all teams linked to this project */
        const connectedTeams = (project.teamIds || [])
          .map((id: any) => teamById.get(String(id))?.name)
          .filter(Boolean);

        /* my role: owner takes priority, otherwise "manages" one of the linked teams */
        let myRole = "Manager";
        if (String(project.ownerId) === String(managerId)) {
          myRole = "Project Owner";
        } else {
          const managedTeam = (project.teamIds || []).find((id: any) =>
            managerTeamIdSet.has(String(id)),
          );
          if (managedTeam) {
            myRole = `Manager — ${teamById.get(String(managedTeam))?.name ?? "Team"}`;
          }
        }

        const health = getHealthFromField(project.health);

        return {
          id: String(project._id),
          name: project.title,
          description: project.description ?? "",

          status: project.status, // ACTIVE / PAUSED / COMPLETED / etc.
          priority: project.priority, // LOW / MEDIUM / HIGH / CRITICAL
          progress,

          department:
            departmentNameById.get(String(project.departmentId)) ||
            project.department ||
            "Unassigned",
          myRole,
          connectedTeams,
          members: memberCount,

          totalTasks,
          completedTasks,
          activeTasks,
          blockedTasks,
          pendingApprovals,
          pendingReviews,
          completionRate,
          weeklyVelocity,
          focusToday,

          currentSprint: "N/A", // NOTE: not on Project schema yet
          estimatedCompletion: formatDate(project.endDate),
          createdAt: formatDate(project.createdAt),
          lastUpdate: timeAgo(lastTask?.lastActivityAt || project.updatedAt),

          budget: formatBudget(project.budget),
          risk,
          deploymentStatus: "N/A", // NOTE: not on Project schema yet

          projectHealth: health,

          milestone: {
            title: "No milestone set", // NOTE: not on Project schema yet
          },

          topPerformer: {
            name: topPerformer.name,
            role: topPerformer.role,
            completedTasks: topPerformer.completedTasks,
            completionRate: topPerformer.completionRate,
          },

          recentActivity,
          activityCount,

          membersPreview,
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
