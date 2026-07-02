// /app/api/projects/[projectId]/overview/route.ts

import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";

import Project from "../../../../../model/project.model";
import Task from "../../../../../model/task.model";
import Team from "../../../../../model/team.model";
import TaskEvent from "../../../../../model/taskEvent";
import ProjectTeam from "../../../../../model/projectTeam.model";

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

    // =========================
    // AUTH
    // =========================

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

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return NextResponse.json(
        {
          message: "Invalid project id",
        },
        {
          status: 400,
        },
      );
    }

    // =========================
    // PROJECT
    // =========================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),

      companyId: new mongoose.Types.ObjectId(companyId),

      isArchived: false,
    }).lean();

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found",
        },
        {
          status: 404,
        },
      );
    }

    // =========================
    // TASK COUNTS
    // =========================

    const totalTasks = await Task.countDocuments({
      projectId: project._id,

      isArchived: false,
    });

    const completedTasks = await Task.countDocuments({
      projectId: project._id,

      status: "VERIFIED",

      isArchived: false,
    });

    const inFocusTasks = await Task.countDocuments({
      projectId: project._id,

      status: "IN_FOCUS",

      isArchived: false,
    });

    const blockedTasks = await Task.countDocuments({
      projectId: project._id,

      status: "BLOCKED",

      isArchived: false,
    });

    const reviewTasks = await Task.countDocuments({
      projectId: project._id,

      status: "PROOF_SUBMITTED",

      isArchived: false,
    });

    // =========================
    // PROGRESS
    // =========================

    const progress =
      totalTasks > 0 ? Math.floor((completedTasks / totalTasks) * 100) : 0;

    // =========================
    // HEALTH
    // =========================

    let health = "HEALTHY";

    if (progress < 30) {
      health = "CRITICAL";
    } else if (progress < 70) {
      health = "AT_RISK";
    }

    // =========================
    // PROJECT TEAMS
    // =========================

    const projectTeams = await ProjectTeam.find({
      projectId: project._id,
    }).lean();

    const teamIds = projectTeams.map((t: any) => t.teamId);

    const teamsRaw = await Team.find({
      _id: {
        $in: teamIds,
      },
    })
      .select("_id name")
      .lean();

    // =========================
    // TEAM METRICS
    // =========================

    const teams = await Promise.all(
      teamsRaw.map(async (team: any) => {
        const teamTotalTasks = await Task.countDocuments({
          projectId: project._id,

          assignedToTeamId: team._id,

          isArchived: false,
        });

        const teamCompletedTasks = await Task.countDocuments({
          projectId: project._id,

          assignedToTeamId: team._id,

          status: "VERIFIED",

          isArchived: false,
        });

        const teamBlockedTasks = await Task.countDocuments({
          projectId: project._id,

          assignedToTeamId: team._id,

          status: "BLOCKED",

          isArchived: false,
        });

        const teamInFocusTasks = await Task.countDocuments({
          projectId: project._id,

          assignedToTeamId: team._id,

          status: "IN_FOCUS",

          isArchived: false,
        });

        const teamProgress =
          teamTotalTasks > 0
            ? Math.floor((teamCompletedTasks / teamTotalTasks) * 100)
            : 0;

        return {
          _id: team._id,

          name: team.name,

          progress: teamProgress,

          active: teamInFocusTasks,

          blocked: teamBlockedTasks,
        };
      }),
    );

    // =========================
    // RECENT ACTIVITY
    // =========================

    const recentActivityRaw = await TaskEvent.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    const recentActivity = recentActivityRaw.map((item: any) => ({
      _id: item._id,

      message: item.message,

      createdAt: item.createdAt,
    }));

    // =========================
    // RESPONSE
    // =========================

    return NextResponse.json(
      {
        project: {
          _id: project._id,

          title: project.title,

          description: project.description,

          priority: project.priority,

          status: project.status,

          progress,

          health,

          dueDate: project.endDate
            ? new Date(project.endDate).toLocaleDateString()
            : "No Deadline",
        },

        stats: {
          totalTasks,

          completedTasks,

          inFocusTasks,

          blockedTasks,

          reviewTasks,
        },

        teams,

        recentActivity,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log("GET PROJECT OVERVIEW ERROR:", error);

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
