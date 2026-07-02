import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Task from "../../../../model/task.model";
import TeamMember from "../../../../model/TeamMember";
import User from "../../../../model/user.model";

export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session || session.user.role !== "EMPLOYEE") {
      return NextResponse.json({ Error: "Unauthorized" }, { status: 401 });
    }
    const companyId = session.user.companyId;
    const userId = session.user.id;

    const member = await TeamMember.findOne({
      companyId,
      userId,
    }).select("teamId");

    const teamId = member?.teamId;
    const now = new Date();

    const tasks = await Task.find({
      $or: [{ assignedToUserId: userId }, { assignedToTeamId: teamId }],
      status: {
        $nin: ["VERIFIED", "REJECTED", "CLOSED"],
      },
      deadline: {
        $gte: now,
        $ne: null,
      },
      isArchived: false,
    })
      .sort({ deadline: 1 })
      .limit(5);

    const deadlines = [];

    for (const task of tasks) {
      const assignedBy = await User.findById(task.createdByUserId).select(
        "name",
      );

      deadlines.push({
        taskTitle: task.title,
        assignedBy: assignedBy?.name || "Unknown",
        priority: task.priority,
        status: task.status,
        deadline: task.deadline,
      });
    }

    return NextResponse.json({
      deadlines,
    });
  } catch (err) {
    console.error("EMPLOYEE UPCOMING DEADLINES ERROR:", err);

    return NextResponse.json(
      {
        error: "EMPLOYEE UPCOMING DEADLINES ERROR",
      },
      {
        status: 500,
      },
    );
  }
};
