// app/api/coach/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";
import Task from "@/model/task.model";
import TeamMember from "@/model/TeamMember";
import Membership from "@/model/membership.model";
import Team from "@/model/team.model";
import Groq from "groq-sdk";
void Team;

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// helper — get stats for one user
async function getUserStats(
  userId: mongoose.Types.ObjectId,
  companyId: mongoose.Types.ObjectId,
) {
  const [total, verified, rejected, overdue, inFocus] = await Promise.all([
    Task.countDocuments({
      assignedToUserId: userId,
      companyId,
      isArchived: false,
    }),
    Task.countDocuments({
      assignedToUserId: userId,
      companyId,
      status: "VERIFIED",
    }),
    Task.countDocuments({
      assignedToUserId: userId,
      companyId,
      status: "REJECTED",
    }),
    Task.countDocuments({
      assignedToUserId: userId,
      companyId,
      deadline: { $lt: new Date() },
      status: { $nin: ["VERIFIED", "CLOSED"] },
      isArchived: false,
    }),
    Task.countDocuments({
      assignedToUserId: userId,
      companyId,
      status: "IN_FOCUS",
    }),
  ]);

  return { total, verified, rejected, overdue, inFocus };
}

// helper — call Groq
async function getAITips(prompt: string): Promise<string[]> {
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content:
            "You are a professional work coach. Give exactly 3 short actionable tips. One tip per line. No numbering. No bullet points. No extra text.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const text = completion.choices[0]?.message?.content ?? "";

    const tips = text
      .split("\n")
      .map((line: string) => line.replace(/^[\d\.\-\*\•]+\s*/, "").trim())
      .filter((line: string) => line.length > 10)
      .slice(0, 3);

    return tips.length > 0 ? tips : getFallbackTips();
  } catch (error) {
    console.log("Groq error:", error);
    return getFallbackTips();
  }
}

function getFallbackTips(): string[] {
  return [
    "Complete your tasks on time to improve your performance score.",
    "Use the focus timer to stay concentrated on one task at a time.",
    "Review any rejected tasks carefully and resubmit with better proof.",
  ];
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
    const name = session.user.name ?? "the user";

    // ── EMPLOYEE ──────────────────────────
    if (role === "EMPLOYEE") {
      const stats = await getUserStats(userId, companyId);

      const prompt = `
Employee named ${name} has these work stats:
- Total tasks assigned: ${stats.total}
- Completed and verified: ${stats.verified}
- Rejected by manager: ${stats.rejected}
- Overdue tasks: ${stats.overdue}
- Currently working on: ${stats.inFocus} task

Give 3 short specific tips to help this employee improve their work performance.
      `.trim();

      const tips = await getAITips(prompt);
      return NextResponse.json({ role: "EMPLOYEE", tips });
    }

    // ── MANAGER ───────────────────────────
    if (role === "MANAGER") {
      const myStats = await getUserStats(userId, companyId);

      const teamMembers = await TeamMember.find({ companyId }).populate(
        "teamId userId",
      );

      const myMembers = (teamMembers as any[]).filter(
        (m) => m.teamId?.managerId?.toString() === session.user.id,
      );

      const teamStats = await Promise.all(
        myMembers.map(async (m: any) => getUserStats(m.userId._id, companyId)),
      );

      const teamTotal = teamStats.reduce((s, t) => s + t.total, 0);
      const teamVerified = teamStats.reduce((s, t) => s + t.verified, 0);
      const teamRejected = teamStats.reduce((s, t) => s + t.rejected, 0);
      const teamOverdue = teamStats.reduce((s, t) => s + t.overdue, 0);

      const prompt = `
Manager named ${name} leads a team with these stats:
- Team size: ${myMembers.length} members
- Total tasks: ${teamTotal}
- Completed: ${teamVerified}
- Rejected: ${teamRejected}
- Overdue: ${teamOverdue}

Give 3 short specific tips to help this manager improve their team's performance.
      `.trim();

      const tips = await getAITips(prompt);
      return NextResponse.json({ role: "MANAGER", tips });
    }

    // ── ADMIN ─────────────────────────────
    if (role === "ADMIN") {
      const memberships = await Membership.find({ companyId });

      const allStats = await Promise.all(
        memberships.map(async (m: any) => getUserStats(m.userId, companyId)),
      );

      const total = allStats.reduce((s, t) => s + t.total, 0);
      const verified = allStats.reduce((s, t) => s + t.verified, 0);
      const rejected = allStats.reduce((s, t) => s + t.rejected, 0);
      const overdue = allStats.reduce((s, t) => s + t.overdue, 0);

      const prompt = `
Company admin named ${name} oversees a company with:
- Total employees: ${memberships.length}
- Total tasks: ${total}
- Completed: ${verified}
- Rejected: ${rejected}
- Overdue: ${overdue}

Give 3 short specific tips to improve overall company productivity and task completion.
      `.trim();

      const tips = await getAITips(prompt);
      return NextResponse.json({ role: "ADMIN", tips });
    }

    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  } catch (error) {
    console.log("GET /api/coach ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
