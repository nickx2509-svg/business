// app/api/manager/teams/route.ts
//
// GET /api/manager/teams
// Returns every team that the logged-in manager owns, shaped exactly like
// your `managerTeams` mock array (metric cards, bottom row, right panel).
//
// NOTE ON FIELDS THAT DON'T EXIST IN YOUR SCHEMA YET:
//   - Team has no `budget`, `currentSprint`, `department` (name) fields.
//     I'm returning `department` from the populated `departmentId`,
//     and `budget` / `currentSprint` as null — add them to Team model
//     if you actually want to store real values.

import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Team from "../../../../model/team.model";
import Task from "../../../../model/task.model";
import TeamMember from "../../../../model/TeamMember";
import Project from "../../../../model/project.model";

export const GET = async () => {
  try {
    await connectDB();

    const session = await auth();

    // BUG FIX: you had `!session || session.user` (backwards).
    // We want to reject when there is NO user.
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const userId = new mongoose.Types.ObjectId(session.user.id);

    // 1. All teams this manager owns, in this company.
    const teams = await Team.find({
      companyId,
      managerId: userId,
    })
      .populate("departmentId", "name")
      .lean();

    if (teams.length === 0) {
      return NextResponse.json({ teams: [] }, { status: 200 });
    }

    const teamIds = teams.map((t) => t._id);

    // 2. Task stats per team, computed in ONE aggregation (fast, no N+1 queries).
    const now = new Date();

    const taskStats = await Task.aggregate([
      {
        $match: {
          companyId,
          assignedToTeamId: { $in: teamIds },
        },
      },
      {
        $group: {
          _id: "$assignedToTeamId",
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: {
              $cond: [{ $in: ["$status", ["VERIFIED", "CLOSED"]] }, 1, 0],
            },
          },
          activeTasks: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    ["COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
                  ],
                },
                1,
                0,
              ],
            },
          },
          overdueTasks: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lt: ["$deadline", now] },
                    { $ne: ["$deadline", null] },
                    {
                      $not: [
                        {
                          $in: ["$status", ["VERIFIED", "CLOSED", "REJECTED"]],
                        },
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
          pendingReviews: {
            $sum: { $cond: [{ $eq: ["$status", "PROOF_SUBMITTED"] }, 1, 0] },
          },
          // Minutes worked today, per team (for "focusToday").
          focusMinutesToday: {
            $sum: {
              $cond: [
                {
                  $gte: [
                    "$lastActivityAt",
                    new Date(now.getFullYear(), now.getMonth(), now.getDate()),
                  ],
                },
                "$actualMinutes",
                0,
              ],
            },
          },
        },
      },
    ]);

    const statsByTeam = new Map(taskStats.map((s) => [String(s._id), s]));

    // 3. Top performer per team: user with most VERIFIED/CLOSED tasks.
    const performerAgg = await Task.aggregate([
      {
        $match: {
          companyId,
          assignedToTeamId: { $in: teamIds },
          assignedToUserId: { $ne: null },
        },
      },
      {
        $group: {
          _id: { teamId: "$assignedToTeamId", userId: "$assignedToUserId" },
          totalAssigned: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $in: ["$status", ["VERIFIED", "CLOSED"]] }, 1, 0],
            },
          },
        },
      },
      {
        $addFields: {
          completionRate: {
            $cond: [
              { $eq: ["$totalAssigned", 0] },
              0,
              {
                $multiply: [{ $divide: ["$completed", "$totalAssigned"] }, 100],
              },
            ],
          },
        },
      },
      { $sort: { completed: -1 } },
      {
        $group: {
          _id: "$_id.teamId",
          topUserId: { $first: "$_id.userId" },
          completedTasks: { $first: "$completed" },
          completionRate: { $first: "$completionRate" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "topUserId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $lookup: {
          from: "teammembers",
          let: { teamId: "$_id", uid: "$topUserId" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$teamId", "$$teamId"] },
                    { $eq: ["$userId", "$$uid"] },
                  ],
                },
              },
            },
          ],
          as: "membership",
        },
      },
    ]);

    const topPerformerByTeam = new Map(
      performerAgg.map((p) => [
        String(p._id),
        {
          name: p.user.name,
          role: p.membership?.[0]?.jobTitle || "Team Member",
          completedTasks: p.completedTasks,
          completionRate: Math.round(p.completionRate),
        },
      ]),
    );

    // 4. Members preview (first 4 per team) + total member count.
    const allMembers = await TeamMember.find({ teamId: { $in: teamIds } })
      .populate("userId", "name")
      .lean();

    const membersByTeam = new Map<string, typeof allMembers>();
    for (const m of allMembers) {
      const key = String(m.teamId);
      if (!membersByTeam.has(key)) membersByTeam.set(key, []);
      membersByTeam.get(key)!.push(m);
    }

    // 5. Connected projects + pending approvals per team.
    const projects = await Project.find({
      companyId,
      teamIds: { $in: teamIds },
    })
      .select("title teamIds approvalStatus")
      .lean();

    const projectsByTeam = new Map<
      string,
      { titles: string[]; pending: number }
    >();
    for (const p of projects) {
      for (const tid of p.teamIds || []) {
        const key = String(tid);
        if (!teamIds.some((t) => String(t) === key)) continue;
        if (!projectsByTeam.has(key))
          projectsByTeam.set(key, { titles: [], pending: 0 });
        const entry = projectsByTeam.get(key)!;
        entry.titles.push(p.title);
        if (p.approvalStatus === "PENDING") entry.pending += 1;
      }
    }

    // 6. Assemble the final shape.
    const result = teams.map((team) => {
      const key = String(team._id);
      const stats = statsByTeam.get(key) || {
        totalTasks: 0,
        completedTasks: 0,
        activeTasks: 0,
        overdueTasks: 0,
        pendingReviews: 0,
        focusMinutesToday: 0,
      };

      const teamMembers = membersByTeam.get(key) || [];
      const projectInfo = projectsByTeam.get(key) || { titles: [], pending: 0 };

      const overdue = stats.overdueTasks;
      const teamHealth =
        overdue === 0
          ? {
              status: "Healthy",
              message:
                "Project delivery is on schedule with no major blockers.",
            }
          : overdue <= 2
            ? {
                status: "Needs Attention",
                message: `${overdue} task(s) are overdue and need follow-up.`,
              }
            : {
                status: "At Risk",
                message: `${overdue} tasks are overdue. Immediate attention required.`,
              };

      const focusHours = Math.floor(stats.focusMinutesToday / 60);
      const focusMins = stats.focusMinutesToday % 60;

      return {
        id: String(team._id),
        name: team.name,
        description: team.description || "",
        status: team.status,

        totalTasks: stats.totalTasks || 0,
        completedTasks: stats.completedTasks,
        activeTasks: stats.activeTasks || 0,
        overdueTasks: stats.overdueTasks || 0,

        members: teamMembers.length,
        activeProjects: projectInfo.titles.length,
        myRole: "Engineering Manager", // adjust once you store manager job titles
        pendingApprovals: projectInfo.pending || 0,
        pendingReviews: stats.pendingReviews || 0,

        connectedProjects: projectInfo.titles,

        department: (team.departmentId as any)?.name || null,
        budget: null, // not tracked on Team model yet
        currentSprint: null, // not tracked on Team model yet
        createdAt: team.createdAt,

        topPerformer: topPerformerByTeam.get(key) || null,

        membersPreview: teamMembers.slice(0, 4).map((m: any) => ({
          name: m.userId?.name || "Unknown",
          role: m.jobTitle || "Member",
        })),

        teamHealth,

        focusToday: `${focusHours}h${focusMins ? ` ${focusMins}m` : ""}`,
      };
    });

    return NextResponse.json({ teams: result }, { status: 200 });
  } catch (err: any) {
    console.error("GET /api/manager/teams error:", err);
    return NextResponse.json(
      { error: err?.message || "Internal server error" },
      { status: 500 },
    );
  }
};
