import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "../../../auth";

import connectDB from "../../../lib/db";

import Company from "../../../model/company.model";
import User from "../../../model/user.model";
import Membership from "../../../model/membership.model";
import Invite from "../../../model/invite.model";
import departmentModel from "../../../model/department.model";
import Team from "../../../model/team.model";

export const POST = async (req: NextRequest) => {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only ADMIN can invite users" },
        { status: 403 },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json({ error: "No active company" }, { status: 400 });
    }

    const inviterId = session.user.id;

    const body = await req.json();

    console.log(body);

    const { email, role, jobTitle, departmentId, teamId } = body;

    if (!email || !role || !jobTitle) {
      return NextResponse.json(
        { error: "Email and role required" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (departmentId) {
      const department = await departmentModel.findOne({
        _id: departmentId,
        companyId,
      });

      if (!department) {
        return NextResponse.json(
          { error: "Department not found." },
          { status: 404 },
        );
      }
    }

    if (teamId) {
      const team = await Team.findOne({
        _id: teamId,
        companyId,
      });

      if (!team) {
        return NextResponse.json({ error: "Team not found." }, { status: 404 });
      }
    }

    if (departmentId && teamId) {
      const team = await Team.findOne({
        _id: teamId,
        departmentId,
        companyId,
      });

      if (!team) {
        return NextResponse.json(
          {
            error: "Selected team does not belong to the selected department.",
          },
          { status: 400 },
        );
      }
    }

    const company = await Company.findById(companyId);

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    // CHECK EXISTING USER

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (user) {
      const membership = await Membership.findOne({
        userId: user._id,
        companyId,
      });

      if (membership) {
        return NextResponse.json(
          { error: "User already in company" },
          { status: 400 },
        );
      }
    }

    // CREATE TOKEN

    const token = crypto.randomBytes(32).toString("hex");

    const expiresAt = new Date();

    expiresAt.setHours(expiresAt.getHours() + 48);

    // CREATE INVITE

    const invite = await Invite.create({
      email: normalizedEmail,
      token,
      companyId,
      invitedBy: inviterId,

      role,
      jobTitle,

      departmentId: departmentId || null,
      teamId: teamId || null,

      status: "PENDING",
      expiresAt,
    });
    // DEV LINK

    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/accept-invite?token=${token}`;

    console.log("INVITE LINK:");
    console.log(inviteLink);

    return NextResponse.json({
      success: true,
      message: "Invite created",
      invite,
      inviteLink,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const invites = await Invite.find({
      companyId: session.user.companyId,
      status: "PENDING",
    })
      .sort({ createdAt: -1 })
      .populate("departmentId", "name")
      .populate("teamId", "name")
      .lean();

    return NextResponse.json({
      invites,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
