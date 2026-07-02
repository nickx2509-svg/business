import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Task from "../../../../model/task.model";
import User from "../../../../model/user.model";
import TaskEvent from "../../../../model/taskEvent";
import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";

export const GET = async (req: NextRequest) => {
  try {
    await connectDB();
    const session = await auth();
    if (!session || session?.user?.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const companyId = session.user.companyId;

    const tasks = await Task.find({
      companyId,
      status: "VERIFIED",
    });

    const leaderboard: Record<string, number> = {};

    for (const task of tasks) {
      const assignee = task.assignedToUserId.toString();
      if (!leaderboard[assignee]) {
        leaderboard[assignee] = 0;
      }
      leaderboard[assignee]++;
    }

    const sorted = Object.entries(leaderboard)
      .map(([userId, tasks]) => ({
        userId,
        tasks,
      }))
      .sort((a, b) => b.tasks - a.tasks);

    const topEmployees = sorted.slice(0, 5);

    const userIds = topEmployees.map(
      (e) => new mongoose.Types.ObjectId(e.userId),
    );

    const users = await User.find({
      _id: { $in: userIds },
    }).select("name email image");

    // SCORE CALCULATION
    const highestTasks = sorted[0]?.tasks || 1;

    const rankedEmployees = sorted.map((employee) => ({
      ...employee,

      score: Math.round((employee.tasks / highestTasks) * 100),
    }));

    // CHANGE: Return all ranked employees instead of just top 5
    const now = new Date();

    const currentWeekStart = new Date();
    currentWeekStart.setDate(now.getDate() - 7);

    const previousWeekStart = new Date();
    previousWeekStart.setDate(now.getDate() - 14);

    const previousWeekEnd = new Date();
    previousWeekEnd.setDate(now.getDate() - 7);

    const currentWeekCount = await TaskEvent.countDocuments({
      companyId,
      type: "TASK_VERIFIED",
      createdAt: {
        $gte: currentWeekStart,
        $lte: now,
      },
    });

    const previousWeekCount = await TaskEvent.countDocuments({
      companyId,
      type: "TASK_VERIFIED",
      createdAt: {
        $gte: previousWeekStart,
        $lte: previousWeekEnd,
      },
    });

    let change = 0;
    if (previousWeekCount === 0) {
      change = currentWeekCount > 0 ? 100 : 0;
    } else {
      change = Math.round(
        ((currentWeekCount - previousWeekCount) / previousWeekCount) * 100,
      );
    }

    // FOCUS TIME

    const focusLeaderboard: Record<string, number> = {};

    for (const task of tasks) {
      const userId = task.assignedToUserId.toString();

      if (!focusLeaderboard[userId]) {
        focusLeaderboard[userId] = 0;
      }

      focusLeaderboard[userId] += task.actualMinutes || 0;
    }
    // RETURN FOCUS LEADERBOARD SORTED
    const employeeFocus = Object.entries(focusLeaderboard)
      .map(([userId, minutes]) => ({
        userId,
        minutes,
      }))
      .sort((a, b) => b.minutes - a.minutes);

    const finalFocusEmployees = employeeFocus.slice(0, 5).map((employee) => {
      const user = users.find((u) => u._id.toString() === employee.userId);

      return {
        userId: employee.userId,
        name: user?.name || "Unknown",
        image: user?.image || "",
        score: employee.minutes,
        change: 0,
        tasks: employee.minutes,
      };
    });

    // MOST IMPROVED
    const currentWeekLeaderboard: Record<string, number> = {};
    const previousWeekLeaderboard: Record<string, number> = {};

    const currentWeekTasks = await Task.find({
      companyId,
      status: "VERIFIED",
      updatedAt: {
        $gte: currentWeekStart,
        $lte: now,
      },
    });

    for (const task of currentWeekTasks) {
      const userId = task.assignedToUserId.toString();

      if (!currentWeekLeaderboard[userId]) {
        currentWeekLeaderboard[userId] = 0;
      }

      currentWeekLeaderboard[userId]++;
    }

    const previousWeekTasks = await Task.find({
      companyId,
      status: "VERIFIED",
      updatedAt: {
        $gte: previousWeekStart,
        $lte: previousWeekEnd,
      },
    });

    for (const task of previousWeekTasks) {
      const userId = task.assignedToUserId.toString();

      if (!previousWeekLeaderboard[userId]) {
        previousWeekLeaderboard[userId] = 0;
      }

      previousWeekLeaderboard[userId]++;
    }
    const employeeImproved = Object.keys(currentWeekLeaderboard).map(
      (userId) => {
        const current = currentWeekLeaderboard[userId] || 0;
        const previous = previousWeekLeaderboard[userId] || 0;

        let improvement = 0;

        if (previous === 0) {
          improvement = current > 0 ? 100 : 0;
        } else {
          improvement = Math.round(((current - previous) / previous) * 100);
        }

        return {
          userId,
          improvement,
          current,
        };
      },
    );
    employeeImproved.sort((a, b) => b.improvement - a.improvement);

    const finalEmployees = rankedEmployees.slice(0, 5).map((employee) => {
      const user = users.find((u) => u._id.toString() === employee.userId);

      return {
        userId: employee.userId,
        name: user?.name || "Unknown",
        image: user?.image || "",
        tasks: employee.tasks,
        score: employee.score,
        change,
      };
    });

    const finalImprovedEmployees = employeeImproved
      .slice(0, 5)
      .map((employee) => {
        const user = users.find((u) => u._id.toString() === employee.userId);

        return {
          userId: employee.userId,
          name: user?.name || "Unknown",
          image: user?.image || "",
          score: employee.improvement,
          change: employee.improvement,
          tasks: employee.current,
        };
      });

    // TEAM COMPLETION
    const teams = await Team.find({
      companyId,
    }).select("name");

    const teamMembers = await TeamMember.find({
      companyId,
    });

    const userToTeam: Record<string, string> = {};

    for (const member of teamMembers) {
      userToTeam[member.userId.toString()] = member.teamId.toString();
    }
    const teamTaskLeaderboard: Record<string, number> = {};
    for (const task of tasks) {
      const userId = task.assignedToUserId.toString();

      const teamId = userToTeam[userId];

      if (!teamId) continue;

      if (!teamTaskLeaderboard[teamId]) {
        teamTaskLeaderboard[teamId] = 0;
      }

      teamTaskLeaderboard[teamId]++;
    }

    const sortedTeamTasks = Object.entries(teamTaskLeaderboard)
      .map(([teamId, tasks]) => ({
        teamId,
        tasks,
      }))
      .sort((a, b) => b.tasks - a.tasks);

    const teamMemberCount: Record<string, number> = {};

    for (const member of teamMembers) {
      const teamId = member.teamId.toString();

      if (!teamMemberCount[teamId]) {
        teamMemberCount[teamId] = 0;
      }

      teamMemberCount[teamId]++;
    }

    const highestTeamTasks = sortedTeamTasks[0]?.tasks || 1;

    const teamTasks = sortedTeamTasks.slice(0, 5).map((team) => {
      const teamInfo = teams.find((t) => t._id.toString() === team.teamId);

      return {
        teamId: team.teamId,
        name: teamInfo?.name || "Unknown Team",

        score: Math.round((team.tasks / highestTeamTasks) * 100),

        change: 0,

        members: teamMemberCount[team.teamId] || 0,
      };
    });

    // TEAM COMPLETION
    const teamStats: Record<
      string,
      {
        total: number;
        verified: number;
      }
    > = {};

    const allTasks = await Task.find({
      companyId,
      isArchived: false,
    });
    console.log(
      "Tasks without assignee:",
      allTasks.filter((t) => !t.assignedToUserId).length,
    );
    for (const task of allTasks) {
      if (!task.assignedToUserId) continue;

      const userId = task.assignedToUserId.toString();

      const teamId = userToTeam[userId];

      if (!teamId) continue;

      if (!teamStats[teamId]) {
        teamStats[teamId] = {
          total: 0,
          verified: 0,
        };
      }

      teamStats[teamId].total++;

      if (task.status === "VERIFIED") {
        teamStats[teamId].verified++;
      }
    }
    const teamCompletion = Object.entries(teamStats)
      .map(([teamId, stats]) => {
        const completionRate =
          stats.total === 0
            ? 0
            : Math.round((stats.verified / stats.total) * 100);

        const teamInfo = teams.find((t) => t._id.toString() === teamId);

        return {
          teamId,
          name: teamInfo?.name || "Unknown Team",
          score: completionRate,
          change: 0,
          members: teamMemberCount[teamId] || 0,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    return NextResponse.json({
      employeeTasks: finalEmployees,
      employeeFocus: finalFocusEmployees,
      employeeImproved: finalImprovedEmployees,

      teamTasks,
      teamCompletion,
    });
  } catch (error) {
    console.error("TOP CONTRIBUTORS ERROR:");
    console.error(error);

    return NextResponse.json(
      { message: "Error fetching top contributors" },
      { status: 500 },
    );
  }
};
