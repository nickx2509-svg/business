
import { NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import { auth } from "../../../../../auth";

import TeamMember from "../../../../../model/TeamMember";

import Task from "../../../../../model/task.model";

import User from "../../../../../model/user.model";

export async function GET(
  req: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  },
) {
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

    const { id } = await params;

    const teamId =
      new mongoose.Types.ObjectId(id);

    // =====================================
    // TEAM MEMBERS
    // =====================================

    const teamMembers =
      await TeamMember.find({
        teamId,

        companyId:
          session.user.companyId,
      }).populate(
        "userId",
        "name role",
      );

    // =====================================
    // FINAL MEMBERS ARRAY
    // =====================================

    const members = [];

    for (const item of teamMembers) {
      const user = item.userId as any;

      // USER TASKS

      const totalTasks =
        await Task.countDocuments({
          assignedToUserId: user._id,

          assignedToTeamId: teamId,
        });

      // COMPLETED TASKS

      const completedTasks =
        await Task.countDocuments({
          assignedToUserId: user._id,

          assignedToTeamId: teamId,

          status: {
            $in: [
              "VERIFIED",
              "CLOSED",
            ],
          },
        });

      // BLOCKED TASKS

      const blockedTasks =
        await Task.countDocuments({
          assignedToUserId: user._id,

          assignedToTeamId: teamId,

          status: "BLOCKED",
        });

      // IN FOCUS

      const inFocusTask =
        await Task.findOne({
          assignedToUserId: user._id,

          assignedToTeamId: teamId,

          status: "IN_FOCUS",
        });

      // PRODUCTIVITY

      const productivity =
        totalTasks === 0
          ? 0
          : Math.round(
              (completedTasks /
                totalTasks) *
                100,
            );

      // STATUS

      let status = "ACTIVE";

      if (blockedTasks > 0) {
        status = "BLOCKED";
      }

      if (inFocusTask) {
        status = "IN_FOCUS";
      }

      members.push({
        _id: item._id,

        name:
          user?.name ||
          "Unknown User",

        role:
          user?.role ||
          "EMPLOYEE",

        status,

        tasks: totalTasks,

        productivity,
      });
    }

    // =====================================
    // STATS
    // =====================================

    const totalMembers =
      members.length;

    const activeWorkers =
      members.filter(
        (m) => m.status === "ACTIVE",
      ).length;

    const managers =
      members.filter(
        (m) => m.role === "MANAGER",
      ).length;

    const avgProductivity =
      members.length === 0
        ? 0
        : Math.round(
            members.reduce(
              (
                acc,
                member,
              ) =>
                acc +
                member.productivity,
              0,
            ) / members.length,
          );

    // =====================================
    // RESPONSE
    // =====================================

    return NextResponse.json({
      stats: {
        totalMembers,

        activeWorkers,

        managers,

        avgProductivity,
      },

      members,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        error:
          "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
