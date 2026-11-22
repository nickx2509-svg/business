// api/teams/[id]/members/route.ts
import { NextResponse } from "next/server";

import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Team from "../../../../../model/team.model";
import TeamMember from "../../../../../model/TeamMember";
import { addTeamMemberSchema } from "../../../../../lib/validator/team_schema";
import Membership from "../../../../../model/membership.model";

// ==============================
// GET - List Team Members
// ==============================
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connectDB();
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const team = await Team.findOne({
    _id: new mongoose.Types.ObjectId(id),
    companyId: new mongoose.Types.ObjectId(session.user.companyId),
  });

  if (!team) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  if (
    session.user.role === "MANAGER" &&
    team.managerId.toString() !== session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const members = await TeamMember.find({
    teamId: team._id,
    companyId: new mongoose.Types.ObjectId(session.user.companyId),
  }).populate("userId", "name email");

  const formatted = members.map((m: any) => ({
    _id: m._id.toString(),

    userId: m.userId._id.toString(),

    name: m.userId.name ?? "Unknown",

    email: m.userId.email ?? "",

    jobTitle: m.jobTitle ?? "",

    activeTasks: 0,

    currentTask: null,

    isActive: false,
  }));

  return NextResponse.json(formatted);
}

// ==============================
// POST - Add Member
// ==============================
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connectDB();
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (
    !session?.user?.id ||
    (session.user.role !== "ADMIN" && session.user.role !== "MANAGER")
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  const team = await Team.findOne({
    _id: new mongoose.Types.ObjectId(id),
    companyId: new mongoose.Types.ObjectId(session.user.companyId),
  });

  if (!team) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  if (
    session.user.role === "MANAGER" &&
    team.managerId.toString() !== session.user.id
  ) {
    return NextResponse.json({ error: "Not your team" }, { status: 403 });
  }

  const body = await req.json();
  const result = addTeamMemberSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.flatten() },
      { status: 400 },
    );
  }

  if (team.status !== "ACTIVE") {
    return NextResponse.json(
      {
        error: "Team must be approved before adding members",
      },
      { status: 400 },
    );
  }

  const objectUserId = new mongoose.Types.ObjectId(result.data.userId);
  const objectCompanyId = new mongoose.Types.ObjectId(session.user.companyId);

  const membership = await Membership.findOne({
    userId: objectUserId,
    companyId: objectCompanyId,
    role: "EMPLOYEE",
  });

  if (!membership) {
    return NextResponse.json(
      { error: "User not valid employee" },
      { status: 400 },
    );
  }

  const existing = await TeamMember.findOne({
    teamId: team._id,
    userId: objectUserId,
  });

  if (existing) {
    return NextResponse.json({ error: "Already in team" }, { status: 400 });
  }

  const member = await TeamMember.create({
    companyId: objectCompanyId,

    teamId: team._id,

    userId: objectUserId,

    jobTitle: result.data.jobTitle,
  });
  return NextResponse.json(member, { status: 201 });
}
