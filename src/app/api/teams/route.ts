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
        "name description status managerId departmentId memberIds createdAt updatedAt",
      )
      .populate({
        path: "departmentId",
        select: "name",
      })
      .populate({
        path: "managerId",
        select: "name",
      });

    const data = await Promise.all(
      teams.map(async (team) => {
        const employeeCount = await TeamMember.countDocuments({
          companyId,
          teamId: team._id,
        });

        const projectCount = await ProjectTeam.countDocuments({
          teamId: team._id,
        });

        const totalTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
        });

        const completedTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: {
            $in: ["VERIFIED", "CLOSED"],
          },
        });

        const pendingTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: {
            $nin: ["VERIFIED", "CLOSED"],
          },
        });

        const activeTasks = await Task.find({
          companyId,
          assignedToTeamId: team._id,
          status: {
            $nin: ["VERIFIED", "CLOSED"],
          },
        }).select("expectedMinutes");

        const workloadMinutes = activeTasks.reduce(
          (sum, task) => sum + (task.expectedMinutes || 0),
          0,
        );

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayTasks = await Task.find({
          companyId,
          assignedToTeamId: team._id,
          lastActivityAt: {
            $gte: today,
          },
        }).select("actualMinutes");

        const minutes = todayTasks.reduce(
          (sum, task) => sum + (task.actualMinutes || 0),
          0,
        );

        const focusToday = `${Math.round(minutes / 60)}h`;

        const reviewedTasks = await Task.find({
          companyId,
          assignedToTeamId: team._id,
          qualityRating: {
            $ne: null,
          },
        }).select("qualityRating");

        const quality =
          reviewedTasks.length === 0
            ? 0
            : Math.round(
                reviewedTasks.reduce(
                  (sum, task) => sum + (task.qualityRating || 0),
                  0,
                ) / reviewedTasks.length,
              );

        const productivity =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        const utilization =
          employeeCount === 0
            ? 0
            : Math.min(
                100,
                Math.round((workloadMinutes / (employeeCount * 8 * 60)) * 100),
              );

        return {
          id: team._id,

          name: team.name,

          description: team.description,

          department: (team.departmentId as any)?.name ?? null,

          manager: (team.managerId as any)?.name ?? null,

          status: team.status,

          employees: employeeCount,

          projects: projectCount,

          tasks: totalTasks,

          completedTasks,

          pendingTasks,

          productivity,

          quality,

          workload: workloadMinutes,

          utilization,

          focusToday,

          createdAt: team.createdAt || null,

          updatedAt: team.updatedAt || null,

          id: team._id,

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
