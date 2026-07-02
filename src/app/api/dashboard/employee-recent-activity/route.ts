import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";

import TaskEvent from "../../../../model/taskEvent";
import Task from "../../../../model/task.model";
import User from "../../../../model/user.model";
import TeamMember from "../../../../model/TeamMember";
import Team from "../../../../model/team.model";

async function buildActivities(events: any[], companyId: string) {
  const activities = [];

  for (const item of events) {
    const user = await User.findById(item.userId).select("name");

    const task = await Task.findById(item.taskId).select("title");

    const member = await TeamMember.findOne({
      userId: item.userId,
      companyId,
    }).select("teamId");

    const team = await Team.findById(member?.teamId).select("name");

    activities.push({
      userName: user?.name || "Unknown User",

      taskTitle: task?.title || "Unknown Task",

      teamName: team?.name || "No Team",

      status: item.type,

      createdAt: item.createdAt,
    });
  }

  return activities;
}

export const GET = async () => {
  try {
    await connectDB();

    const session = await auth();

    if (!session || session.user.role !== "EMPLOYEE") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = session.user.companyId;

    const userId = session.user.id;

    const now = new Date();

    const todayStart = new Date();
    todayStart.setDate(now.getDate() - 1);

    const weekStart = new Date();
    weekStart.setDate(now.getDate() - 7);

    const monthStart = new Date();
    monthStart.setDate(now.getDate() - 30);

    const todayEvents = await TaskEvent.find({
      companyId,
      userId,

      createdAt: {
        $gte: todayStart,
        $lte: now,
      },
    })
      .sort({ createdAt: -1 })
      .limit(6);

    const weekEvents = await TaskEvent.find({
      companyId,
      userId,

      createdAt: {
        $gte: weekStart,
      },
    })
      .sort({ createdAt: 1 })
      .limit(6);

    const monthEvents = await TaskEvent.find({
      companyId,
      userId,

      createdAt: {
        $gte: monthStart,
      },
    })
      .sort({ createdAt: 1 })
      .limit(6);

    const todayActivities = await buildActivities(todayEvents, companyId);

    const weekActivities = await buildActivities(weekEvents, companyId);

    const monthActivities = await buildActivities(monthEvents, companyId);

    return NextResponse.json({
      todayActivities,
      weekActivities,
      monthActivities,
    });
  } catch (error) {
    console.error("EMPLOYEE RECENT ACTIVITY ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
};
