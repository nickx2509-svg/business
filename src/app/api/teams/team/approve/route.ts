import { NextResponse } from "next/server";

import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Team from "../../../../../model/team.model";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ADMIN ONLY

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const team = await Team.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(id),
        companyId: new mongoose.Types.ObjectId(session.user.companyId),
      },
      {
        status: "ACTIVE",
        approvedBy: session.user.id,
        approvedAt: new Date(),
      },
      {
        new: true,
      },
    );

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    return NextResponse.json(team);
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
