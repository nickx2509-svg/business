import TeamMember from "../../../../model/TeamMember";
import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Task from "../../../../model/task.model";
import User from "../../../../model/user.model";
import Team from "../../../../model/team.model";

export const GET = async () => {
  try {
    await connectDB();

    const session = await auth();

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = session.user.companyId;

    const now = new Date();

    const tasks = await Task.find({
      companyId,
      status: {
        $nin: ["CLOSED", "REJECTED", "VERIFIED"],
      },
      deadline: {
        $gte: now,
        $ne: null,
      },
      isArchived: false,
    })
      .sort({ deadline: 1 })
      .limit(5);

    const employeeDeadlines = [];
    const teamDeadlines = [];

    for (const task of tasks) {
      const user = await User.findById(task.assignedToUserId).select("name");

      if (task.assignedToTeamId) {
        const team = await Team.findById(task.assignedToTeamId).select("name");

        teamDeadlines.push({
          taskTitle: task.title,
          teamName: team?.name || "No Team",
          deadline: task.deadline,
          priority: task.priority,
          status: task.status,
        });
      }

      employeeDeadlines.push({
        taskTitle: task.title,
        employeeName: user?.name || "Unassigned",
        deadline: task.deadline,
        priority: task.priority,
        status: task.status,
      });

      console.log({
        title: task.title,
        assignedToUserId: task.assignedToUserId,
        assignedToTeamId: task.assignedToTeamId,
      });
    }

    return NextResponse.json({
      employeeDeadlines,
      teamDeadlines,
    });
  } catch (error) {
    console.error("Error fetching upcoming deadlines:", error);

    return NextResponse.json(
      {
        error: "Failed to fetch upcoming deadlines",
      },
      {
        status: 500,
      },
    );
  }
};
