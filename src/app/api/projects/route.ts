import { NextResponse } from "next/server";

import mongoose from "mongoose";

import { auth } from "../../../auth";

import connectDB from "../../../lib/db";

import Project from "../../../model/project.model";

import Notification from "../../../model/notification.model";

import Membership from "../../../model/membership.model";
import Task from "../../../model/task.model";
import ProjectTeam from "../../../model/projectTeam.model";
import ProjectMember from "../../../model/projectMember.model";
import { createProjectSchema } from "../../../lib/validator/createProjectSchema";
import departmentModel from "../../../model/department.model";
import Team from "../../../model/team.model";
import User from "../../../model/user.model";

// ------------------------------------------------------------------
// helpers
// ------------------------------------------------------------------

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
          "Project execution is progressing on schedule with no major blockers.",
      };
    case "AT_RISK":
      return {
        status: "At Risk",
        message: "This project has blockers that need attention.",
      };
    case "CRITICAL":
      return {
        status: "Critical",
        message: "Critical issues are actively blocking delivery.",
      };
    default:
      return {
        status: "Healthy",
        message: "No health concerns reported.",
      };
  }
}

function activityAction(status?: string) {
  switch (status?.toUpperCase()) {
    case "VERIFIED":
    case "CLOSED":
      return "completed";
    case "PROOF_SUBMITTED":
      return "submitted";
    case "BLOCKED":
      return "flagged a blocker on";
    default:
      return "updated";
  }
}

// ==========================================
// GET /api/projects
// ==========================================
export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "UNATHURSED" }, { status: 404 });
    }
    const companyId = session.user.companyId;

    const projects = await Project.find({
      companyId,
      approvalStatus: "APPROVED",
      isArchived: false,
    })
      .select(
        `
  title
  description
  status
  health
  priority
  tags
  budget
  startDate
  endDate
  createdAt
  updatedAt
  departmentId
  teamIds
  ownerId
  `,
      )
      .populate({ path: "departmentId", select: "name" })
      .populate({ path: "teamIds", select: "name" })
      .populate({ path: "ownerId", select: "name role title" })
      .sort({ createdAt: -1 });

    const data = await Promise.all(
      projects.map(async (project) => {
        const projectId = project._id;

        /* ── task counts ── */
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
          Task.countDocuments({ companyId, projectId, status: "BLOCKED" }),
          // NOTE: adjust these status strings to match your real Task enum
          Task.countDocuments({
            companyId,
            projectId,
            status: "PENDING_APPROVAL",
          }),
          Task.countDocuments({ companyId, projectId, status: "IN_REVIEW" }),
          Task.findOne({ companyId, projectId })
            .sort({ lastActivityAt: -1 })
            .select("lastActivityAt"),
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
          (sum, t: any) => sum + (t.actualMinutes || 0),
          0,
        );
        const focusToday = `${Math.round(todayMinutes / 60)}h`;

        /* members via ProjectMember, joined to User */
        const members = await ProjectMember.find({ projectId }).populate({
          path: "userId",
          select: "name role title",
        });

        const memberCount = members.length;

        const memberStats = await Promise.all(
          members.map(async (pm: any) => {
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
                  .select("title"),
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
              currentTask: (currentTask as any)?.title ?? undefined,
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
          currentTask: m.currentTask,
        }));

        /* recent activity: last 5 tasks touched on this project */
        const recentTasks = await Task.find({ companyId, projectId })
          .sort({ lastActivityAt: -1 })
          .limit(5)
          .populate({ path: "assignedToUserId", select: "name" })
          .select("title status lastActivityAt assignedToUserId");

        const recentActivity = recentTasks.map((t: any) => ({
          user: t.assignedToUserId?.name ?? "Unassigned",
          action: `${activityAction(t.status)} ${t.title ?? "a task"}`,
          time: timeAgo(t.lastActivityAt),
        }));

        const totalActivityCount = await Task.countDocuments({
          companyId,
          projectId,
          lastActivityAt: { $ne: null },
        });

        const health = getHealthFromField((project as any).health);

        /* activeSprints: not tracked on schema — approximate as 1 if
           there's active work, 0 otherwise. NOTE: replace with a real
           sprint count once sprints are modeled. */
        const activeSprints = activeTasks > 0 ? 1 : 0;

        /* budgetUsed: not tracked on schema — approximate proportionally
           to progress against the total budget. NOTE: replace with a
           real spend field once tracked. */
        const budgetNum = (project as any).budget || 0;
        const budgetUsedNum = Math.round((budgetNum * progress) / 100);

        return {
          id: String(project._id),

          name: project.title,
          description: project.description ?? "",

          status: project.status,
          priority: project.priority,
          progress,

          department: (project.departmentId as any)?.name ?? "Unassigned",

          manager: {
            name: (project.ownerId as any)?.name ?? "Unassigned",
            role: (project.ownerId as any)?.title ?? "Manager",
          },

          connectedTeams: ((project.teamIds as any[]) || []).map((t) => t.name),
          members: memberCount,

          totalTasks,
          completedTasks,
          activeTasks,
          blockedTasks,
          activeSprints,
          pendingApprovals,
          pendingReviews,
          completionRate,

          createdAt: formatDate(project.createdAt),
          lastUpdated: timeAgo(
            (lastTask as any)?.lastActivityAt || project.updatedAt,
          ),
          estimatedCompletion: formatDate(project.endDate),
          currentSprint: "N/A", // NOTE: not on Project schema yet

          budget: formatBudget(budgetNum),
          budgetUsed: formatBudget(budgetUsedNum),

          risk,
          deploymentStatus: "N/A", // NOTE: not on Project schema yet
          projectHealth: health,

          focusToday,
          weeklyVelocity,

          milestone: {
            title: "No milestone set", // NOTE: not on Project schema yet
            progress: 0,
          },

          topPerformer: {
            name: topPerformer.name,
            role: topPerformer.role,
            completedTasks: topPerformer.completedTasks,
            completionRate: topPerformer.completionRate,
          },

          membersPreview,

          recentActivity,
          totalActivityCount,
        };
      }),
    );

    return NextResponse.json(
      {
        success: true,
        projects: data,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
};

// ==========================================
// POST /api/projects
// ==========================================
export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await auth();

    // AUTH
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const role = session.user.role;

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        { message: "No company context found" },
        { status: 400 },
      );
    }

    // ONLY ADMIN + MANAGER
    if (role !== "ADMIN" && role !== "MANAGER") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // BODY
    const body = await req.json();

    const validated = createProjectSchema.safeParse(body);

    if (!validated.success) {
      console.log("BODY =", body);

      console.log(validated.error.format());

      return NextResponse.json(
        {
          message: "Validation failed",
          errors: validated.error.format(),
        },
        { status: 400 },
      );
    }

    const {
      title,
      description,
      priority,
      startDate,
      endDate,
      tags,
      departmentId,
      teamIds,
      memberIds,
      ownerId,
    } = validated.data;

    let projectOwnerId = userId;

    if (role === "ADMIN") {
      projectOwnerId = ownerId || userId;
    }

    if (role === "MANAGER") {
      projectOwnerId = userId;
    }
    // ==========================================
    // ROLE LOGIC
    // ==========================================

    let projectStatus: "DRAFT" | "ACTIVE" = "DRAFT";

    let approvalStatus: "PENDING" | "APPROVED" = "PENDING";

    let approvedByUserId = null;

    // ADMIN
    if (role === "ADMIN") {
      projectStatus = "ACTIVE";

      approvalStatus = "APPROVED";

      approvedByUserId = new mongoose.Types.ObjectId(userId);
    }

    if (departmentId) {
      const department = await departmentModel.findOne({
        _id: departmentId,
        companyId,
      });

      if (!department) {
        return NextResponse.json(
          { message: "Department not found." },
          { status: 404 },
        );
      }
    }

    if (teamIds?.length) {
      const count = await Team.countDocuments({
        companyId,
        _id: {
          $in: teamIds,
        },
      });

      if (count !== teamIds.length) {
        return NextResponse.json(
          { message: "Invalid team selected." },
          { status: 400 },
        );
      }
    }
    if (memberIds?.length) {
      const count = await Membership.countDocuments({
        companyId,
        userId: {
          $in: memberIds,
        },
      });

      if (count !== memberIds.length) {
        return NextResponse.json(
          {
            message: "Invalid members selected.",
          },
          {
            status: 400,
          },
        );
      }
    }

    if (role === "ADMIN") {
      const ownerMembership = await Membership.findOne({
        companyId,
        userId: projectOwnerId,
        role: {
          $in: ["ADMIN", "MANAGER"],
        },
      });

      if (!ownerMembership) {
        return NextResponse.json(
          {
            message: "Invalid project head.",
          },
          {
            status: 400,
          },
        );
      }
    }
    // MANAGER
    if (role === "MANAGER") {
      if (priority === "HIGH" || priority === "CRITICAL") {
        projectStatus = "DRAFT";

        approvalStatus = "PENDING";
      } else {
        projectStatus = "ACTIVE";

        approvalStatus = "APPROVED";
      }
    }

    // ==========================================
    // CREATE PROJECT
    // ==========================================

    const project = await Project.create({
      companyId: new mongoose.Types.ObjectId(companyId),

      ownerId: new mongoose.Types.ObjectId(projectOwnerId),

      createdByUserId: new mongoose.Types.ObjectId(userId),

      title,

      description: description || "",

      priority,

      status: projectStatus,

      approvalStatus,

      approvedByUserId,

      startDate: startDate ? new Date(startDate) : null,

      endDate: endDate ? new Date(endDate) : null,

      tags: tags || [],

      departmentId: departmentId
        ? new mongoose.Types.ObjectId(departmentId)
        : null,
    });

    if (memberIds?.length) {
      await ProjectMember.insertMany(
        memberIds.map((memberId) => ({
          projectId: project._id,
          userId: memberId,
          assignedByUserId: userId,
        })),
      );
    }

    if (teamIds?.length) {
      await ProjectTeam.insertMany(
        teamIds.map((teamId) => ({
          projectId: project._id,
          teamId,
          assignedByUserId: userId,
        })),
      );
    }
    // ==========================================
    // MANAGER -> SEND ADMIN NOTIFICATION
    // ==========================================

    if (role === "MANAGER" && approvalStatus === "PENDING") {
      const admins = await Membership.find({
        companyId: new mongoose.Types.ObjectId(companyId),

        role: "ADMIN",
      });

      // create notifications
      const notifications = admins.map((admin: any) => ({
        companyId: new mongoose.Types.ObjectId(companyId),

        receiverUserId: admin.userId,

        senderUserId: new mongoose.Types.ObjectId(userId),

        type: "PROJECT_APPROVAL_REQUEST",

        title: "Project Approval Request",

        message: `${title} requires approval`,

        priority: priority === "CRITICAL" ? "URGENT" : priority,

        isRead: false,

        actionUrl: `/dashboard/all-projects`,
      }));

      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    // ==========================================
    // RESPONSE
    // ==========================================

    return NextResponse.json(
      {
        message:
          role === "ADMIN"
            ? "Project created successfully"
            : "Project submitted for approval",

        project,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.log("POST /api/projects ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
