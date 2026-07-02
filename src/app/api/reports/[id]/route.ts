import { NextRequest, NextResponse } from "next/server";

import connectDB from "../../../../lib/db";

import { auth } from "../../../../auth";

import Project from "../../../../model/project.model";

import Task from "../../../../model/task.model";
import Team from "../../../../model/team.model";
import Membership from "../../../../model/membership.model";
import User from "../../../../model/user.model";

import ProjectMember from "../../../../model/projectMember.model";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      id: string;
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

    const { id: reportId } = await params;
    // =====================================================
    // PROJECT
    // =====================================================

    // =====================================================
    // PROJECT
    // =====================================================

    const project = await Project.findOne({
      _id: reportId,
      companyId,
    }).lean();

    if (project) {
      const tasks = await Task.find({
        projectId: project._id,
      })
        .sort({
          updatedAt: -1,
        })
        .lean();

      const members = await ProjectMember.find({
        projectId: project._id,
      }).lean();

      const totalTasks = tasks.length;

      const completedTasks = tasks.filter(
        (task: any) => task.status === "CLOSED",
      ).length;

      const blockedTasks = tasks.filter(
        (task: any) => task.status === "BLOCKED",
      ).length;

      const overdueTasks = tasks.filter((task: any) => {
        if (!task.deadline) return false;

        return new Date(task.deadline) < new Date() && task.status !== "CLOSED";
      }).length;

      const inFocusTasks = tasks.filter(
        (task: any) => task.status === "IN_FOCUS",
      ).length;

      const queuedTasks = tasks.filter(
        (task: any) => task.status === "QUEUED",
      ).length;

      const progress =
        totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

      let health = "Healthy";

      if (blockedTasks >= 5) {
        health = "Blocked";
      } else if (overdueTasks >= 5) {
        health = "At Risk";
      }

      return NextResponse.json({
        report: {
          id: project._id,
          title: project.title,
          description: project.description || "No description available.",
          type: "Projects",
          health,
          progress,
          totalTasks,
          completed: completedTasks,
          blocked: blockedTasks,
          overdue: overdueTasks,
          inFocus: inFocusTasks,
          queued: queuedTasks,
          activePeople: members.length,
          updatedAt: new Date(project.updatedAt).toLocaleDateString(),
          recentTasks: tasks.slice(0, 8),
          members,
        },
      });
    }

    // =====================================================
    // TEAM
    // =====================================================

    const team = await Team.findOne({
      _id: reportId,
      companyId,
    }).lean();

    if (team) {
      const tasks = await Task.find({
        companyId,
        assignedToTeamId: team._id,
        isArchived: false,
      })
        .sort({
          updatedAt: -1,
        })
        .lean();

      const totalTasks = tasks.length;

      const completedTasks = tasks.filter(
        (task: any) => task.status === "CLOSED",
      ).length;

      const blockedTasks = tasks.filter(
        (task: any) => task.status === "BLOCKED",
      ).length;

      const overdueTasks = tasks.filter((task: any) => {
        if (!task.deadline) return false;

        return new Date(task.deadline) < new Date() && task.status !== "CLOSED";
      }).length;

      const inFocusTasks = tasks.filter(
        (task: any) => task.status === "IN_FOCUS",
      ).length;

      const queuedTasks = tasks.filter(
        (task: any) => task.status === "QUEUED",
      ).length;

      const progress =
        totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

      return NextResponse.json({
        report: {
          id: team._id,
          title: team.name,
          description: team.description || "Team execution analytics.",
          type: "Teams",
          health: "Healthy",
          progress,
          totalTasks,
          completed: completedTasks,
          blocked: blockedTasks,
          overdue: overdueTasks,
          inFocus: inFocusTasks,
          queued: queuedTasks,
          activePeople: 1,
          updatedAt: new Date(team.updatedAt).toLocaleDateString(),
          recentTasks: tasks.slice(0, 8),
          members: [],
        },
      });
    }

    // =====================================================
    // PEOPLE
    // =====================================================

    const user = await User.findById(reportId).lean();

    if (user) {
      const tasks = await Task.find({
        companyId,
        assignedToUserId: user._id,
        isArchived: false,
      })
        .sort({
          updatedAt: -1,
        })
        .lean();

      const activeTask = tasks.find(
        (task: any) =>
          task.status === "IN_FOCUS" || task.status === "COMMITTED",
      );

      const totalTasks = tasks.length;

      const completedTasks = tasks.filter(
        (task: any) => task.status === "CLOSED",
      ).length;

      const blockedTasks = tasks.filter(
        (task: any) => task.status === "BLOCKED",
      ).length;

      const overdueTasks = tasks.filter((task: any) => {
        if (!task.deadline) return false;

        return new Date(task.deadline) < new Date() && task.status !== "CLOSED";
      }).length;

      const inFocusTasks = tasks.filter(
        (task: any) => task.status === "IN_FOCUS",
      ).length;

      const queuedTasks = tasks.filter(
        (task: any) => task.status === "QUEUED",
      ).length;

      const progress =
        totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

      return NextResponse.json({
        report: {
          id: user._id,
          title: user.name,
          description: activeTask
            ? `Currently working on "${activeTask.title}"`
            : "No active task right now.",
          type: "People",
          health: "Healthy",
          progress,
          totalTasks,
          completed: completedTasks,
          blocked: blockedTasks,
          overdue: overdueTasks,
          inFocus: inFocusTasks,
          queued: queuedTasks,
          activePeople: activeTask ? 1 : 0,
          updatedAt: new Date(user.updatedAt).toLocaleDateString(),
          recentTasks: tasks.slice(0, 8),
          members: [],
        },
      });
    }

    return NextResponse.json(
      {
        message: "Report not found",
      },
      {
        status: 404,
      },
    );
  } catch (error) {
    console.log(error);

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
