// ==============================
// DELETE - Remove Member
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Team from "../../../../../../model/team.model";
import TeamMember from "../../../../../../model/TeamMember";

// ==============================
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> },
) {
  await connectDB();
  const session = await auth();

  if (
    !session?.user?.id ||
    (session.user.role !== "ADMIN" && session.user.role !== "MANAGER")
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, userId } = await params;

  const team = await Team.findOne({
    _id: new mongoose.Types.ObjectId(id),
    companyId: new mongoose.Types.ObjectId(session.user.companyId),
  });

  if (
    session.user.role === "MANAGER" &&
    team.managerId.toString() !== session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await TeamMember.deleteOne({
    teamId: team._id,
    userId: new mongoose.Types.ObjectId(userId),
  });

  return NextResponse.json({ success: true });
}
