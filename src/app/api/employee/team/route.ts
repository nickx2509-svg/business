import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";

import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";
import Task from "../../../../model/task.model";
import Project from "../../../../model/project.model";
import ProjectTeam from "../../../../model/projectTeam.model";
import User from "../../../../model/user.model";
import Department from "../../../../model/department.model";
void Department;
void User;
void Project;

export const GET = async () => {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = session.user.companyId;
    const userId = session.user.id;

    // Step 1
    console.log("Session User:", session.user);

    const allMembers = await TeamMember.find().lean();
    console.log("ALL TEAM MEMBERS:", allMembers);

    const memberships = await TeamMember.find({
      companyId,
      userId,
    }).lean();

    console.log("MY MEMBERSHIPS:", memberships);

    console.log("companyId", companyId);
    console.log("userId", userId);
    console.log("memberships", memberships);

    const teamIds = memberships.map((m) => m.teamId);

    // Step 2
    const teams = await Team.find({
      companyId,
      _id: { $in: teamIds },
    })
      .populate("managerId", "name")
      .populate("departmentId", "name")
      .lean();

    // Step 3
    const response = await Promise.all(
      teams.map(async (team) => {
        const membership = memberships.find(
          (m) => m.teamId.toString() === team._id.toString(),
        );

        const members = await TeamMember.countDocuments({
          companyId,
          teamId: team._id,
        });

        const projects = await ProjectTeam.countDocuments({
          teamId: team._id,
        });

        const teamActiveTasks = await Task.countDocuments({
          companyId,
          assignedToTeamId: team._id,
          status: {
            $nin: ["VERIFIED", "CLOSED"],
          },
        });

        const myTotal = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          assignedToTeamId: team._id,
        });

        const myCompleted = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          assignedToTeamId: team._id,
          status: "VERIFIED",
        });

        const myInProgress = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          assignedToTeamId: team._id,
          status: {
            $in: ["COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
          },
        });

        const myOverdue = await Task.countDocuments({
          companyId,
          assignedToUserId: userId,
          assignedToTeamId: team._id,
          deadline: {
            $lt: new Date(),
          },
          status: {
            $nin: ["VERIFIED", "CLOSED"],
          },
        });

        const currentTask = await Task.findOne({
          companyId,
          assignedToUserId: userId,
          assignedToTeamId: team._id,
          status: "IN_FOCUS",
        });

        const teammateMemberships = await TeamMember.find({
          companyId,
          teamId: team._id,
        })
          .populate("userId", "name status")
          .limit(6)
          .lean();

        const teammates = teammateMemberships.map((member: any) => ({
          name: member.userId?.name,
          role: member.jobTitle,
          status: member.userId?.status,
        }));

        return {
          id: team._id,

          name: team.name,

          description: team.description,

          department: (team.departmentId as any)?.name ?? "No Department",

          manager: (team.managerId as any)?.name ?? "Unknown",

          role: membership?.jobTitle ?? "-",

          status: team.status,

          joinedDate: membership?.createdAt,

          members,

          projects,

          progress: 0,

          teamActiveTasks,

          myTasks: {
            total: myTotal,
            completed: myCompleted,
            inProgress: myInProgress,
            overdue: myOverdue,
          },

          teammates,

          currentTask: currentTask?.title ?? null,

          budget: null,

          createdAt: team.createdAt,
        };
      }),
    );

    return NextResponse.json({
      teams: response,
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
