import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import mongoose from "mongoose";
import ProjectTeam from "../../../../../../model/projectTeam.model";
import TeamMember from "../../../../../../model/TeamMember";
import Task from "../../../../../../model/task.model";
import ProjectMember from "../../../../../../model/projectMember.model";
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

    // ===============================
    // VERIFY PROJECT
    // ===============================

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

    // ===============================
    // CONNECTED TEAMS
    // ===============================

    const projectTeams = await ProjectTeam.find({
      projectId: project._id,
    }).populate({
      path: "teamId",
      populate: {
        path: "managerId",
        select: "name",
      },
    });

    const teams = await Promise.all(
      projectTeams.map(async (item: any) => {
        const team = item.teamId;

        const memberCount = await TeamMember.countDocuments({
          teamId: team._id,
        });

        const activeTasks = await Task.countDocuments({
          assignedToTeamId: team._id,
          status: {
            $in: [
              "QUEUED",
              "COMMITTED",
              "IN_FOCUS",
              "PROOF_SUBMITTED",
              "BLOCKED",
            ],
          },
        });

        const completedTasks = await Task.countDocuments({
          assignedToTeamId: team._id,
          status: "VERIFIED",
        });

        const totalTasks = await Task.countDocuments({
          assignedToTeamId: team._id,
        });

        const progress =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        let status = "Healthy";

        if (progress < 60) {
          status = "Needs Attention";
        } else if (progress < 85) {
          status = "Stable";
        }

        const latestTask = await Task.findOne({
          assignedToTeamId: team._id,
        }).sort({
          updatedAt: -1,
        });

        return {
          _id: team._id,
          name: team.name,
          lead: team.managerId?.name,
          members: memberCount,
          activeTasks,
          progress,
          status,
          lastActivity: latestTask?.updatedAt || null,
        };
      }),
    );

    // ===============================
    // DIRECT CONTRIBUTORS
    // ===============================

    const projectMembers = await ProjectMember.find({
      projectId: project._id,
    }).populate("userId", "name email");

    const contributors = projectMembers.map((member: any) => ({
      _id: member.userId._id,
      name: member.userId.name,
      email: member.userId.email,
    }));

    // ===============================
    // SUMMARY
    // ===============================

    const totalTeams = teams.length;

    const totalContributors =
      contributors.length + teams.reduce((sum, team) => sum + team.members, 0);

    const summary = {
      teams: totalTeams,
      contributors: totalContributors,
      teamLeads: totalTeams,
      workforceHealth: teams.some((t) => t.status === "Needs Attention")
        ? "Needs Attention"
        : "Good",
    };

    // ===============================
    // CAPACITY
    // ===============================

    const assigned = await Task.countDocuments({
      projectId: project._id,
    });

    const active = await Task.countDocuments({
      projectId: project._id,
      status: {
        $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
      },
    });

    const overloaded = await Task.countDocuments({
      projectId: project._id,
      priority: "URGENT",
      status: {
        $ne: "VERIFIED",
      },
    });

    const available = Math.max(totalContributors - active, 0);

    const capacity = {
      assigned,
      active,
      overloaded,
      available,
    };

    // ===============================
    // INSIGHTS
    // ===============================

    const insights: string[] = [];

    teams.forEach((team) => {
      if (team.status === "Needs Attention") {
        insights.push(`${team.name} requires management attention.`);
      }

      if (team.activeTasks > 20) {
        insights.push(`${team.name} has high workload.`);
      }

      if (team.progress > 90) {
        insights.push(`${team.name} is performing excellently.`);
      }
    });

    if (insights.length === 0) {
      insights.push("All teams are operating normally.");
    }

    // ===============================
    // RETURN
    // ===============================

    return NextResponse.json(
      {
        summary,
        teams,
        contributors,
        capacity,
        insights,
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
