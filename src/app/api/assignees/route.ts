// app/api/assignees/route.ts
import { NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import { auth } from "../../../auth";
import mongoose from "mongoose";
import TeamMember from "../../../model/TeamMember";
import Membership from "../../../model/membership.model";
import Team from "../../../model/team.model";

void Team;

export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const role = session.user.role;

    // Employee — only themselves
    if (role === "EMPLOYEE") {
      return NextResponse.json({
        assignees: [
          {
            _id: userId,
            name: session.user.name ?? "Me",
            email: session.user.email ?? "",
            role: "EMPLOYEE",
          },
        ],
      });
    }

    // Manager — themselves + their team members
    if (role === "MANAGER") {
      const teamMembers = await TeamMember.find({
        companyId,
      }).populate("teamId userId");

      const myTeamMembers = teamMembers
        .filter(
          (m: any) => m.teamId && m.teamId.managerId.toString() === userId,
        )
        .map((m: any) => ({
          _id: m.userId._id.toString(),
          name: m.userId.name ?? "Unknown",
          email: m.userId.email ?? "",
          role: "EMPLOYEE",
        }));

      // add themselves
      const assignees = [
        {
          _id: userId,
          name: session.user.name ?? "Me",
          email: session.user.email ?? "",
          role: "MANAGER",
        },
        ...myTeamMembers,
      ];

      return NextResponse.json({ assignees });
    }

    // Admin — everyone in company
    if (role === "ADMIN") {
      const memberships = await Membership.find({ companyId }).populate(
        "userId",
        "name email",
      );

      const assignees = memberships
        .filter((m: any) => m.userId)
        .map((m: any) => ({
          _id: m.userId._id.toString(),
          name: m.userId.name ?? "Unknown",
          email: m.userId.email ?? "",
          role: m.role,
        }));

      return NextResponse.json({ assignees });
    }

    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  } catch (error) {
    console.log("GET /api/assignees ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
