// app/api/performance/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";
import Task from "@/model/task.model";
import TeamMember from "@/model/TeamMember";
import Team from "@/model/team.model";
import Membership from "@/model/membership.model";
void Team;

// helper — calculate score for one user
async function calcUserScore(
  userId: mongoose.Types.ObjectId,
  companyId: mongoose.Types.ObjectId,
) {
  const total = await Task.countDocuments({
    assignedToUserId: userId,
    companyId,
    isArchived: false,
  });

  const verified = await Task.countDocuments({
    assignedToUserId: userId,
    companyId,
    status: "VERIFIED",
    isArchived: false,
  });

  const rejected = await Task.countDocuments({
    assignedToUserId: userId,
    companyId,
    status: "REJECTED",
    isArchived: false,
  });

  const overdue = await Task.countDocuments({
    assignedToUserId: userId,
    companyId,
    deadline: { $lt: new Date() },
    status: { $nin: ["VERIFIED", "CLOSED"] },
    isArchived: false,
  });

  // verified on time
  const verifiedOnTime = await Task.countDocuments({
    assignedToUserId: userId,
    companyId,
    status: "VERIFIED",
    isArchived: false,
    $expr: { $lte: ["$updatedAt", "$deadline"] },
  });

  // score formula
  let score = 0;
  if (total > 0) {
    score = Math.round((verified / total) * 100 - rejected * 5 - overdue * 3);
    score = Math.max(0, Math.min(100, score));
  }

  const onTimeRate =
    verified > 0 ? Math.round((verifiedOnTime / verified) * 100) : 0;

  return {
    total,
    verified,
    rejected,
    overdue,
    onTimeRate,
    score,
  };
}

// helper — weekly graph data (last 7 days)
async function getWeeklyData(
  userId: mongoose.Types.ObjectId,
  companyId: mongoose.Types.ObjectId,
) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const start = new Date();
    start.setDate(start.getDate() - i);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setHours(23, 59, 59, 999);

    const count = await Task.countDocuments({
      assignedToUserId: userId,
      companyId,
      status: "VERIFIED",
      updatedAt: { $gte: start, $lte: end },
    });

    days.push({
      day: start.toLocaleDateString("en-US", { weekday: "short" }),
      count,
    });
  }
  return days;
}

// helper — streak
async function getStreak(
  userId: mongoose.Types.ObjectId,
  companyId: mongoose.Types.ObjectId,
) {
  let streak = 0;
  let i = 0;

  while (i < 30) {
    const start = new Date();
    start.setDate(start.getDate() - i);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setHours(23, 59, 59, 999);

    const count = await Task.countDocuments({
      assignedToUserId: userId,
      companyId,
      status: "VERIFIED",
      updatedAt: { $gte: start, $lte: end },
    });

    if (count === 0) break;
    streak++;
    i++;
  }

  return streak;
}

export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = new mongoose.Types.ObjectId(session.user.id);
    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const role = session.user.role;

    // ── EMPLOYEE ──────────────────────────
    if (role === "EMPLOYEE") {
      const stats = await calcUserScore(userId, companyId);
      const weekly = await getWeeklyData(userId, companyId);
      const streak = await getStreak(userId, companyId);

      return NextResponse.json({
        role: "EMPLOYEE",
        score: stats.score,
        streak,
        weekly,
        breakdown: {
          total: stats.total,
          verified: stats.verified,
          rejected: stats.rejected,
          overdue: stats.overdue,
          onTimeRate: stats.onTimeRate,
        },
      });
    }

    // ── MANAGER ───────────────────────────
    if (role === "MANAGER") {
      const myStats = await calcUserScore(userId, companyId);
      const weekly = await getWeeklyData(userId, companyId);
      const streak = await getStreak(userId, companyId);

      // get team members
      const teamMembers = await TeamMember.find({
        companyId,
      }).populate("teamId userId");

      const myMembers = teamMembers.filter(
        (m: any) => m.teamId?.managerId?.toString() === session.user.id,
      );

      const memberStats = await Promise.all(
        myMembers.map(async (m: any) => {
          const s = await calcUserScore(m.userId._id, companyId);
          return {
            userId: m.userId._id.toString(),
            name: m.userId.name ?? "Unknown",
            ...s,
          };
        }),
      );

      const teamAvgScore =
        memberStats.length > 0
          ? Math.round(
              memberStats.reduce((sum, m) => sum + m.score, 0) /
                memberStats.length,
            )
          : 0;

      return NextResponse.json({
        role: "MANAGER",
        score: myStats.score,
        streak,
        weekly,
        breakdown: {
          total: myStats.total,
          verified: myStats.verified,
          rejected: myStats.rejected,
          overdue: myStats.overdue,
          onTimeRate: myStats.onTimeRate,
        },
        team: {
          avgScore: teamAvgScore,
          members: memberStats,
        },
      });
    }

    // ── ADMIN ─────────────────────────────
    if (role === "ADMIN") {
      const memberships = await Membership.find({ companyId }).populate(
        "userId",
        "name",
      );

      const allStats = await Promise.all(
        memberships
          .filter((m: any) => m.userId)
          .map(async (m: any) => {
            const s = await calcUserScore(m.userId._id, companyId);
            return {
              userId: m.userId._id.toString(),
              name: m.userId.name ?? "Unknown",
              role: m.role,
              ...s,
            };
          }),
      );

      const companyScore =
        allStats.length > 0
          ? Math.round(
              allStats.reduce((sum, s) => sum + s.score, 0) / allStats.length,
            )
          : 0;

      const topPerformer = [...allStats].sort((a, b) => b.score - a.score)[0];
      const totalVerified = allStats.reduce((sum, s) => sum + s.verified, 0);
      const totalOverdue = allStats.reduce((sum, s) => sum + s.overdue, 0);

      return NextResponse.json({
        role: "ADMIN",
        companyScore,
        topPerformer: topPerformer ?? null,
        breakdown: {
          totalVerified,
          totalOverdue,
          totalMembers: allStats.length,
        },
        members: allStats,
      });
    }

    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  } catch (error) {
    console.log("GET /api/performance ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
