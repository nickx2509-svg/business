import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Team from "../../../../model/team.model";

import Project from "../../../../model/project.model";
import ProjectMember from "../../../../model/projectMember.model";
import ProjectTeam from "../../../../model/projectTeam.model";

import Task from "../../../../model/task.model";
import User from "../../../../model/user.model";
console.log("TEAM MODEL", Team.modelName);

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerTeams = await Team.find({
      managerId: new mongoose.Types.ObjectId(session.user.id),
    });

    const teamIds = managerTeams.map((team) => team._id);

    const projectTeams = await ProjectTeam.find({
      teamId: { $in: teamIds },
    });

    const projectIds = projectTeams.map((item) => item.projectId);

    const projects = await Project.find({
      companyId,
      approvalStatus: "APPROVED",
      isArchived: false,
      $or: [
        {
          ownerId: new mongoose.Types.ObjectId(session.user.id),
        },
        {
          _id: { $in: projectIds },
        },
      ],
    })
      .populate("ownerId", "name")
      .sort({ createdAt: -1 });

    const formattedProjects = await Promise.all(
      projects.map(async (project: any) => {
        const totalTasks = await Task.countDocuments({
          projectId: project._id,
        });

        const completedTasks = await Task.countDocuments({
          projectId: project._id,

          status: "VERIFIED",
        });

        const activeTasks = await Task.countDocuments({
          projectId: project._id,

          status: {
            $in: ["QUEUED", "COMMITTED", "IN_FOCUS"],
          },
        });

        const blockedTasks = await Task.countDocuments({
          projectId: project._id,

          status: "BLOCKED",
        });

        const memberCount = await ProjectMember.countDocuments({
          projectId: project._id,
        });

        const teamCount = await ProjectTeam.countDocuments({
          projectId: project._id,
        });
        console.log("MODELS", mongoose.modelNames());
        const projectTeams = await ProjectTeam.find({
          projectId: project._id,
        }).populate("teamId", "name");

        const teamNames = projectTeams.map((item: any) => item.teamId?.name);

        const lastTask = await Task.findOne({
          projectId: project._id,
        }).sort({
          lastActivityAt: -1,
        });

        const progress =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        let health = "Healthy";

        if (progress < 30) {
          health = "Critical";
        } else if (progress < 70) {
          health = "At Risk";
        }

        let risk = "Low";

        if (blockedTasks >= 10) {
          risk = "High";
        } else if (blockedTasks >= 3) {
          risk = "Medium";
        }

        return {
          id: project._id,

          title: project.title,

          description: project.description,

          owner: project.ownerId?.name || "Unknown",

          priority: project.priority,

          status: project.status,

          health,

          risk,

          progress,

          totalTasks,

          completedTasks,

          activeTasks,

          blockedTasks,

          memberCount,

          teamCount,

          teamNames,

          tags: project.tags || [],

          dueDate: project.endDate
            ? new Date(project.endDate).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "No Deadline",

          createdAt: project.createdAt
            ? new Date(project.createdAt).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "",

          lastUpdate: lastTask?.lastActivityAt
            ? new Date(lastTask.lastActivityAt).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : new Date(project.updatedAt).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
        };
      }),
    );

    return NextResponse.json({
      projects: formattedProjects,
    });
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
