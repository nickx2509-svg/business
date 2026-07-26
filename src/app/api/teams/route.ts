// api/teams/route.ts

import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import { auth } from "../../../auth";
import { createTeamSchema } from "../../../lib/validator/team_schema";
import Team from "../../../model/team.model";
import departmentModel from "../../../model/department.model";
import Membership from "../../../model/membership.model";
import Project from "../../../model/project.model";
import Task from "../../../model/task.model";
import TeamMember from "../../../model/TeamMember";
import ProjectMember from "../../../model/projectMember.model";
import ProjectTeam from "../../../model/projectTeam.model";

export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 404 });
    }
    const companyId = session.user.companyId;

    const teams = await Team.find({
      companyId,
      status: "ACTIVE",
    })
      .select(
        "name description status managerId departmentId memberIds budget currentSprint createdAt updatedAt",
      )
      .populate({ path: "departmentId", select: "name" })
      .populate({ path: "managerId", select: "name" });

    const data = await Promise.all(
      teams.map(async (team) => {
        /* ── members ── */
        const teamMembers = await TeamMember.find({
          companyId,
          teamId: team._id,
        }).populate({ path: "userId", select: "name role title" });

        const employeeCount = teamMembers.length;

        /* ── projects ── */
        const teamProjects = await ProjectTeam.find({
          teamId: team._id,
        }).populate({ path: "projectId", select: "name" });

        const projectCount = teamProjects.length;
        const connectedProjects = teamProjects
          .map((pt: any) => pt.projectId?.name)
          .filter(Boolean)
          .slice(0, 5);

        /* ── task counts ── */
        const totalTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
        });

        const completedTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: { $in: ["VERIFIED", "CLOSED"] },
        });

        const now = new Date();

        const overdueTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: { $nin: ["VERIFIED", "CLOSED"] },
          dueDate: { $lt: now },
        });

        // NOTE: adjust these two status strings to match your real Task enum
        const pendingApprovals = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: "PENDING_APPROVAL",
        });

        const pendingReviews = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: "IN_REVIEW",
        });

        const activeTasksList = await Task.find({
          companyId,
          assignedToTeamId: team._id,
          status: { $nin: ["VERIFIED", "CLOSED"] },
        }).select("expectedMinutes");

        const activeTasks = activeTasksList.length;

        const workloadMinutes = activeTasksList.reduce(
          (sum, task) => sum + (task.expectedMinutes || 0),
          0,
        );

        /* ── focus today ── */
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayTasks = await Task.find({
          companyId,
          assignedToTeamId: team._id,
          lastActivityAt: { $gte: today },
        }).select("actualMinutes");

        const todayMinutes = todayTasks.reduce(
          (sum, task) => sum + (task.actualMinutes || 0),
          0,
        );

        const focusToday = `${Math.round(todayMinutes / 60)}h`;

        /* ── per-member completed task counts, for top performer + previews ── */
        const memberStats = await Promise.all(
          teamMembers.map(async (member: any) => {
            const userId = member.userId?._id;

            const memberTotal = await Task.countDocuments({
              companyId,
              assignedToTeamId: team._id,
              assignedToUserId: userId,
            });

            const memberCompleted = await Task.countDocuments({
              companyId,
              assignedToTeamId: team._id,
              assignedToUserId: userId,
              status: { $in: ["VERIFIED", "CLOSED"] },
            });

            const lastActiveTask = await Task.findOne({
              companyId,
              assignedToTeamId: team._id,
              assignedToUserId: userId,
            })
              .sort({ lastActivityAt: -1 })
              .select("title");

            return {
              name: member.userId?.name ?? "Unknown",
              role: member.userId?.title ?? member.userId?.role ?? "Member",
              completedTasks: memberCompleted,
              totalTasks: memberTotal,
              completionRate:
                memberTotal === 0
                  ? 0
                  : Math.round((memberCompleted / memberTotal) * 100),
              activity: lastActiveTask?.title ?? "No recent activity",
            };
          }),
        );

        /* ── top performer: highest completion rate among members with tasks ── */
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

        const membersPreview = memberStats.slice(0, 4).map((m) => ({
          name: m.name,
          role: m.role,
          activity: m.activity,
        }));

        /* ── team health: derived from overdue ratio ── */
        const overdueRatio = totalTasks === 0 ? 0 : overdueTasks / totalTasks;

        let teamHealth: { status: string; message: string };
        if (overdueRatio === 0) {
          teamHealth = {
            status: "Healthy",
            message: "Delivery is on schedule with no critical blockers.",
          };
        } else if (overdueRatio < 0.15) {
          teamHealth = {
            status: "At Watch",
            message: "A small number of tasks are slipping past due date.",
          };
        } else {
          teamHealth = {
            status: "At Risk",
            message: `${overdueTasks} task${overdueTasks === 1 ? "" : "s"} overdue — delivery may be blocked.`,
          };
        }

        return {
          id: String(team._id),

          name: team.name,

          description: team.description ?? "",

          status: team.status,

          department: (team.departmentId as any)?.name ?? "Unassigned",

          manager: {
            name: (team.managerId as any)?.name ?? "Unassigned",
            role: "Manager", // NOTE: replace with real title/role field if you store one on the user/membership
          },

          totalTasks,
          completedTasks,
          activeTasks,
          overdueTasks,
          pendingApprovals,
          pendingReviews,

          members: employeeCount,

          activeProjects: projectCount,

          connectedProjects,

          budget: (team as any).budget ?? "N/A",

          currentSprint: (team as any).currentSprint ?? "N/A",

          createdAt: team.createdAt ?? null,
          updatedAt: team.updatedAt ?? null,

          focusToday,

          topPerformer: {
            name: topPerformer.name,
            role: topPerformer.role,
            completedTasks: topPerformer.completedTasks,
            completionRate: topPerformer.completionRate,
          },

          membersPreview,

          teamHealth,

          // kept for compatibility with any other consumers of this route
          departmentId: (team.departmentId as any)?._id ?? null,
          managerId: (team.managerId as any)?._id ?? null,
        };
      }),
    );

    return NextResponse.json(
      {
        success: true,
        teams: data,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error: "Internal Server Error",
      },
      { status: 500 },
    );
  }
};
export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "unauthorised" }, { status: 400 });
    }
    if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json();

    const result = createTeamSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.flatten() },
        { status: 400 },
      );
    }

    const status = session.user.role === "ADMIN" ? "ACTIVE" : "PENDING";

    let managerId = session.user.id;

    if (session.user.role === "ADMIN") {
      managerId = result.data.managerId;
    }

    if (session.user.role === "MANAGER") {
      managerId = session.user.id;
    }

    let departmentId = result.data.departmentId;
    if (session.user.role === "MANAGER") {
      const manager = await Membership.findOne({
        userId: session.user.id,
        companyId: session.user.companyId,
      });

      if (manager?.departmentId) {
        departmentId = manager.departmentId;
      }
    }

    if (session.user.role === "ADMIN") {
      if (departmentId) {
      }

      const managerMembership = await Membership.findOne({
        userId: managerId,
        companyId: session.user.companyId,
        role: "MANAGER",
      });

      if (!managerMembership) {
        return NextResponse.json(
          {
            error: "Invalid team head.",
          },
          {
            status: 400,
          },
        );
      }

      if (departmentId) {
        const department = await departmentModel.findOne({
          _id: departmentId,
          companyId: session.user.companyId,
        });

        if (!department) {
          return NextResponse.json(
            {
              error: "Department not found.",
            },
            {
              status: 404,
            },
          );
        }
      }
      if (result.data.memberIds?.length) {
        const count = await Membership.countDocuments({
          companyId: session.user.companyId,
          userId: {
            $in: result.data.memberIds,
          },
        });

        if (count !== result.data.memberIds.length) {
          return NextResponse.json(
            {
              error: "Invalid members selected.",
            },
            {
              status: 400,
            },
          );
        }
      }

      console.log("departmentId =", departmentId);
      console.log("managerId =", managerId);
      console.log("Team schema =", Team.schema.path("departmentId")?.options);

      const team = await Team.create({
        companyId: session.user.companyId,

        departmentId,

        managerId,

        name: result.data.name,

        description: result.data.description,

        memberIds: result.data.memberIds || [],

        status,
      });
      console.log("SESSION:", session);

      return NextResponse.json(team, { status: 201 });
    }
  } catch (error) {
    console.log("Api Team create api error: ", error);
    return NextResponse.json(
      { error: "Internal sever Error in team Post create API" },
      { status: 500 },
    );
  }
};
