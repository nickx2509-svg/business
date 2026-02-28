import { NextResponse } from "next/server";
import { auth } from "@/auth";
import Team from "@/model/team.model";
import Membership from "@/model/membership.model";
import { addTeamMemberSchema } from "@/lib/validator/team_schema";
import connectDB from "@/lib/db";
import TeamMember from "@/model/TeamMember";

export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  await connectDB();
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.user.role !== "MANAGER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const team = await Team.findOne({
    _id: params.id,
    companyId: session.user.companyId,
  });

  if (!team) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  if (team.managerId.toString() !== session.user.id) {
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

  // Ensure user is EMPLOYEE in this company
  const membership = await Membership.findOne({
    userId: result.data.userId,
    companyId: session.user.companyId,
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
    userId: result.data.userId,
  });

  if (existing) {
    return NextResponse.json({ error: "Already in team" }, { status: 400 });
  }

  const member = await TeamMember.create({
    companyId: session.user.companyId,
    teamId: team._id,
    userId: result.data.userId,
  });

  return NextResponse.json(member, { status: 201 });
}
export async function DELETE(
  req: Request,
  { params }: { params: { id: string; userId: string } },
) {
  await connectDB();
  const session = await auth();

  if (!session || session.user.role !== "MANAGER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const team = await Team.findOne({
    _id: params.id,
    companyId: session.user.companyId,
  });

  if (!team || team.managerId.toString() !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await TeamMember.deleteOne({
    teamId: team._id,
    userId: params.userId,
  });

  return NextResponse.json({ success: true });
}
