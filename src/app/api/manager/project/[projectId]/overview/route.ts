import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import Task from "../../../../../../model/task.model";
import ProjectMember from "../../../../../../model/projectMember.model";
import ProjectTeam from "../../../../../../model/projectTeam.model";
import TeamMember from "../../../../../../model/TeamMember";
import User from "../../../../../../model/user.model";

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
    // LOAD RELATED DATA
    // =====================================

    const tasks = await Task.find({
      companyId,
      projectId: project._id,
      isArchived: false,
    });

    const directMembers = await ProjectMember.countDocuments({
      projectId: project._id,
    });

    const projectTeams = await ProjectTeam.find({
      projectId: project._id,
    });

    const teamIds = projectTeams.map((t) => t.teamId);

    const teamMembers = await TeamMember.countDocuments({
      teamId: {
        $in: teamIds,
      },
    });

    const manager = await User.findById(project.ownerId);

    // =====================================
    // METRICS
    // =====================================

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter((t) => t.status === "VERIFIED").length;

    const activeTasks = tasks.filter(
      (t) => t.status === "COMMITTED" || t.status === "IN_FOCUS",
    ).length;

    const blockedTasks = tasks.filter((t) => t.status === "BLOCKED").length;

    const progress =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // =====================================
    // RISK LEVEL
    // =====================================

    let risk = "Low";

    if (blockedTasks >= 10) {
      risk = "High";
    } else if (blockedTasks >= 5) {
      risk = "Medium";
    }

    // =====================================
    // BUILD RESPONSE
    // =====================================

    const overview = {
      name: project.title,

      description: project.description,

      priority: project.priority,

      status: project.status,

      progress,

      risk,
    };

    const metrics = {
      progress,

      members: directMembers + teamMembers,

      totalTasks,

      completedTasks,

      activeTasks,

      blockedTasks,
    };

    const information = {
      manager: manager?.name,

      department: project.department,

      dueDate: project.endDate,

      createdAt: project.createdAt,

      lastUpdate: project.updatedAt,
    };

    const timeline = {
      created: project.createdAt,

      dueDate: project.endDate,

      lastUpdate: project.updatedAt,

      status: project.status,
    };

    return NextResponse.json(
      {
        overview,

        metrics,

        information,

        timeline,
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
