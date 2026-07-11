import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";

import Project from "../../../../model/project.model";
import ProjectMember from "../../../../model/projectMember.model";
import ProjectTeam from "../../../../model/projectTeam.model";
import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";
import Task from "../../../../model/task.model";
import User from "../../../../model/user.model";
void User;
void Team;

export const GET = async () => {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const companyId = session.user.companyId;
    const userId = session.user.id;

    // ----------------------------------------------------
    // Find every project this employee belongs to
    // ----------------------------------------------------

    const memberships = await ProjectMember.find({
      userId,
    }).lean();

    const projectIds = memberships.map((m) => m.projectId);

    if (projectIds.length === 0) {
      return NextResponse.json({
        projects: [],
      });
    }

    // ----------------------------------------------------
    // Load all projects
    // ----------------------------------------------------

    const projects = await Project.find({
      companyId,
      _id: {
        $in: projectIds,
      },
      isArchived: false,
    })
      .populate("ownerId", "name")
      .lean();

    // ----------------------------------------------------
    // Build response
    // ----------------------------------------------------

    const response = await Promise.all(
      projects.map(async (project) => {
        // ----------------------------------------------------
        // Teams assigned to this project
        // ----------------------------------------------------

        const projectTeams = await ProjectTeam.find({
          projectId: project._id,
        })
          .populate("teamId", "name")
          .lean();

        const team = projectTeams.map((t: any) => ({
          name: t.teamId?.name ?? "Unknown Team",
        }));

        // ----------------------------------------------------
        // Manager
        // ----------------------------------------------------

        const manager = {
          id: (project.ownerId as any)?._id?.toString() ?? "",
          name: (project.ownerId as any)?.name ?? "Unknown",
        };

        // ----------------------------------------------------
        // Members (max 6)
        // ----------------------------------------------------

        const projectMembers = await ProjectMember.find({
          projectId: project._id,
        })
          .populate("userId", "name")
          .limit(6)
          .lean();

        const members = await Promise.all(
          projectMembers.map(async (member: any) => {
            const teamMember = await TeamMember.findOne({
              companyId,
              userId: member.userId?._id,
            }).lean();

            return {
              name: member.userId?.name ?? "Unknown",
              role: teamMember?.jobTitle ?? "",
            };
          }),
        );

        const myMembership = memberships.find(
          (m) => m.projectId.toString() === project._id.toString(),
        );

        const myTeamMember = await TeamMember.findOne({
          companyId,
          userId,
        }).lean();

        const myRole = myTeamMember?.jobTitle ?? "";

        // ----------------------------------------------------
        // Employee task counts
        // ----------------------------------------------------

        const totalTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          projectId: project._id,
        });

        const completedTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          projectId: project._id,
          status: {
            $in: ["VERIFIED", "CLOSED"],
          },
        });

        const activeTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          projectId: project._id,
          status: {
            $in: ["COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
          },
        });

        const overdueTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          projectId: project._id,
          deadline: {
            $lt: new Date(),
          },
          status: {
            $nin: ["VERIFIED", "CLOSED"],
          },
        });

        // ----------------------------------------------------
        // Current Focus Task
        // ----------------------------------------------------

        const currentFocusTask = await Task.findOne({
          companyId,
          assignedToUserId: userId,
          projectId: project._id,
          status: "IN_FOCUS",
        }).lean();

        // ----------------------------------------------------
        // Progress
        // ----------------------------------------------------

        const progress =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        // ----------------------------------------------------
        // Deadline
        // ----------------------------------------------------

        const deadline = project.endDate?.toISOString().split("T")[0] ?? null;

        // ----------------------------------------------------
        // Return
        // ----------------------------------------------------

        return {
          id: project._id.toString(),
          title: project.title,
          description: project.description,
          status: project.status,
          priority: project.priority,
          progress,
          deadline,
          team,
          tags: project.tags ?? [],
          myRole,

          manager,
          myWork: {
            totalTasks,
            completedTasks,
            activeTasks,
            overdueTasks,
          },
          currentFocusTask: currentFocusTask
            ? {
                title: currentFocusTask.title,
              }
            : null,
          members,
          updatedAt: project.updatedAt,
          createdAt: project.createdAt,
        };
      }),
    );
    return NextResponse.json({
      projects: response,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
};
