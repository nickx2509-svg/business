import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";

import ProjectTeam from "../../../../../model/projectTeam.model";
import Team from "../../../../../model/team.model";
import TeamMember from "../../../../../model/TeamMember";
import Task from "../../../../../model/task.model";
import User from "../../../../../model/user.model";

export async function GET(
  req: Request,
  context: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const companyId = session.user.companyId;

    const { projectId } = await context.params;

    console.log("PROJECT ID:", projectId);
    console.log("COMPANY ID:", companyId);

    // =========================================
    // PROJECT TEAM RELATIONS
    // =========================================

    const projectTeams = await ProjectTeam.find({
      projectId: new mongoose.Types.ObjectId(projectId),
    }).lean();

    console.log("PROJECT TEAMS:", projectTeams);

    const teamIds = projectTeams.map((item: any) => item.teamId);

    // =========================================
    // GET TEAMS
    // =========================================

    const teams = await Team.find({
      _id: {
        $in: teamIds,
      },

      companyId: new mongoose.Types.ObjectId(companyId),
    }).lean();

    // =========================================
    // FORMAT TEAMS
    // =========================================

    const formattedTeams = await Promise.all(
      teams.map(async (team: any) => {
        // =====================================
        // TEAM MEMBERS
        // =====================================

        const members = await TeamMember.find({
          companyId: new mongoose.Types.ObjectId(companyId),

          teamId: team._id,
        }).lean();

        // =====================================
        // TEAM TASKS
        // =====================================

        const tasks = await Task.find({
          companyId: new mongoose.Types.ObjectId(companyId),

          projectId: new mongoose.Types.ObjectId(projectId),

          assignedToTeamId: team._id,

          isArchived: false,
        }).lean();

        // =====================================
        // TEAM LEAD
        // =====================================

        let leadName = "No Lead";

        if (team.managerId) {
          const lead = await User.findById(team.managerId).select("name");

          if (lead) {
            leadName = lead.name;
          }
        }

        // =====================================
        // STATS
        // =====================================

        const activeTasks = tasks.filter(
          (task: any) => task.status === "IN_FOCUS",
        ).length;

        const blockedTasks = tasks.filter(
          (task: any) => task.status === "BLOCKED",
        ).length;

        const completedTasks = tasks.filter(
          (task: any) => task.status === "VERIFIED" || task.status === "CLOSED",
        ).length;

        const totalTasks = tasks.length;

        // =====================================
        // PROGRESS
        // =====================================

        const progress =
          totalTasks > 0 ? Math.floor((completedTasks / totalTasks) * 100) : 0;

        // =====================================
        // HEALTH
        // =====================================

        let health = "Healthy";

        if (blockedTasks >= 3) {
          health = "Needs Attention";
        }

        return {
          _id: team._id,

          name: team.name,

          lead: leadName,

          health,

          progress,

          activeWorkers: members.length,

          blockedTasks,

          completedTasks,

          activeTasks,
        };
      }),
    );

    // =========================================
    // TOP STATS
    // =========================================

    const totalTeams = formattedTeams.length;

    const activeWorkers = formattedTeams.reduce(
      (acc: number, team: any) => acc + team.activeWorkers,
      0,
    );

    const blockedTasks = formattedTeams.reduce(
      (acc: number, team: any) => acc + team.blockedTasks,
      0,
    );

    const completedTasks = formattedTeams.reduce(
      (acc: number, team: any) => acc + team.completedTasks,
      0,
    );

    return NextResponse.json(
      {
        stats: {
          totalTeams,

          activeWorkers,

          blockedTasks,

          completedTasks,
        },

        teams: formattedTeams,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log("GET PROJECT TEAMS ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
