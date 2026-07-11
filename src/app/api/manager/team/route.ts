// app/api/manager/teams/route.ts
//
// GET /api/manager/teams
// Same computed shape as the Admin Team API — just scoped to teams
// where managerId === the logged-in manager's own id.
//
// Only models that are actually called are imported (Team, TeamMember,
// ProjectTeam, Task) — no populate-only imports here, so no risk of the
// tree-shaking issue from the People API.

import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";

import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";
import ProjectTeam from "../../../../model/projectTeam.model";
import Task from "../../../../model/task.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const managerId = new mongoose.Types.ObjectId(session.user.id);

    // ----------------------------------------------------------
    // Only teams this manager owns
    // ----------------------------------------------------------
    const teams = await Team.find({
      companyId,
      managerId,
      status: "ACTIVE",
    })
      .select("name description status createdAt updatedAt")
      .lean();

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
          status: { $in: ["VERIFIED", "CLOSED"] },
        });

        const pendingTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: { $nin: ["VERIFIED", "CLOSED"] },
        });

        const activeTasks = await Task.find({
          companyId,
          assignedToTeamId: team._id,
          status: { $nin: ["VERIFIED", "CLOSED"] },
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
          lastActivityAt: { $gte: today },
        }).select("actualMinutes");

        const minutes = todayTasks.reduce(
          (sum, task) => sum + (task.actualMinutes || 0),
          0,
        );

        const focusToday = `${Math.round(minutes / 60)}h`;

        const reviewedTasks = await Task.find({
          companyId,
          assignedToTeamId: team._id,
          qualityRating: { $ne: null },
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
}
