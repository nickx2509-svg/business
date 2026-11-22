// api/team/[id]available-members
import { NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import { auth } from "../../../../../auth";

import Membership from "../../../../../model/membership.model";

import TeamMember from "../../../../../model/TeamMember";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const teamId = new mongoose.Types.ObjectId(id);

    // ALL COMPANY EMPLOYEES

    const memberships = await Membership.find({
      companyId,

      role: "EMPLOYEE",
    }).populate("userId", "name email");

    // TEAM MEMBERS

    const teamMembers = await TeamMember.find({
      teamId,
    });

    const existingUserIds = teamMembers.map((m) => m.userId.toString());

    // REMOVE ALREADY ADDED USERS

    const available = memberships.filter(
      (m: any) => !existingUserIds.includes(m.userId?._id?.toString()),
    );

    // FORMAT

    const formatted = available.map((m: any) => ({
      _id: m.userId._id.toString(),

      name: m.userId.name || "Unknown",

      email: m.userId.email || "",

      status: m.status,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
