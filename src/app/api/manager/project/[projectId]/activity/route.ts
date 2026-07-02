import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import Task from "../../../../../../model/task.model";
import TaskEvent from "../../../../../../model/taskEvent";
import ProjectTeam from "../../../../../../model/projectTeam.model";
export async function GET(
  req: NextRequest,
  {
    params,
  }: {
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

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    // =====================================
    // VERIFY PROJECT
    // =====================================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
      approvalStatus: "APPROVED",
      isArchived: false,
    });

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    // =====================================
    // TASKS
    // =====================================

    const tasks = await Task.find({
      companyId,
      projectId: project._id,
      isArchived: false,
    });

    // =====================================
    // RECENT ACTIVITY
    // =====================================

    const recentActivity = await TaskEvent.find({
      companyId,
    })
      .populate("userId", "name image")
      .sort({
        createdAt: -1,
      })
      .limit(20);

    // =====================================
    // SUMMARY
    // =====================================

    const totalActivities = recentActivity.length;

    const completedMilestones = tasks.filter(
      (t) => t.status === "VERIFIED",
    ).length;

    const risks = tasks.filter(
      (t) => t.status === "BLOCKED" || t.aiRiskFlag === true,
    ).length;

    const contributors = new Set(
      tasks
        .filter((t) => t.assignedToUserId)
        .map((t) => String(t.assignedToUserId)),
    ).size;

    const summary = {
      activities: totalActivities,
      milestones: completedMilestones,
      risks,
      contributors,
    };

    // =====================================
    // TEAM ACTIVITY
    // =====================================

    const teams = await ProjectTeam.find({
      projectId: project._id,
    }).populate("teamId");

    const teamActivity = await Promise.all(
      teams.map(async (item: any) => {
        const actions = await Task.countDocuments({
          companyId,
          projectId: project._id,
          assignedToTeamId: item.teamId._id,
        });

        return {
          id: item.teamId._id,
          team: item.teamId.name,
          actions,
        };
      }),
    );

    // =====================================
    // RISK EVENTS
    // =====================================

    const riskEvents = tasks
      .filter((task) => task.status === "BLOCKED" || task.aiRiskFlag)
      .map((task) => ({
        title: task.title,
        time: task.updatedAt,
      }));

    // =====================================
    // MILESTONES
    // =====================================

    const milestones = [
      {
        title: "Project Approved",
        status: project.approvalStatus,
      },
      {
        title: "Development Started",
        status: tasks.length > 0 ? "Completed" : "Pending",
      },
      {
        title: "Tasks Verified",
        status: completedMilestones > 0 ? "In Progress" : "Pending",
      },
    ];

    // =====================================
    // HIGHLIGHTS
    // =====================================

    let mostActiveUser = "-";

    if (recentActivity.length > 0) {
      mostActiveUser = recentActivity[0].userId?.name || "-";
    }

    let topTeam = "-";

    if (teamActivity.length > 0) {
      topTeam = [...teamActivity].sort((a, b) => b.actions - a.actions)[0].team;
    }

    const latestUpload = await Task.findOne({
      companyId,
      projectId: project._id,
      "proofs.0": {
        $exists: true,
      },
    }).sort({
      updatedAt: -1,
    });

    const highlights = {
      mostActiveUser,
      topTeam,
      latestUpload: latestUpload?.title || "-",
      lastUpdate: recentActivity[0]?.createdAt || null,
    };

    // =====================================
    // RETURN
    // =====================================

    return NextResponse.json(
      {
        summary,
        recentActivity,
        milestones,
        riskEvents,
        teamActivity,
        highlights,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}
