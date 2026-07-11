import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import mongoose from "mongoose";
import Team from "../../../../../../model/team.model";
import Membership from "../../../../../../model/membership.model";
import departmentModel from "../../../../../../model/department.model";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      teamId: string;
    }>;
  },
) {
  try {
    await connectDB();
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { teamId } = await params;
    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return NextResponse.json(
        { message: "Invalid department id" },
        { status: 400 },
      );
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const team = await Team.findOne({
      _id: teamId,
      companyId,
    })
      .populate("managerId", "name email")
      .populate("departmentId", "name")
      .lean();

    if (!team) {
      return NextResponse.json({ message: "Team not found" }, { status: 404 });
    }

    const managers = await Membership.find({
      companyId,
      role: "MANAGER",
      status: "ACTIVE",
    })
      .populate("userId", "name email")
      .lean();

    const managerOptions = managers
      .filter((m: any) => m.userId)
      .map((m: any) => ({
        id: m.userId._id.toString(),
        label: m.userId.name,
      }));

    const departments = await departmentModel
      .find({
        companyId,
        status: "ACTIVE",
      })
      .select("name")
      .lean();

    const departmentOptions = departments.map((d: any) => ({
      id: d._id.toString(),
      label: d.name,
    }));

    return NextResponse.json({
      team: {
        _id: team._id,
        name: team.name,
        description: team.description,
        status: team.status,

        manager: team.managerId
          ? {
              id: team.managerId._id,
              name: team.managerId.name,
              email: team.managerId.email,
            }
          : null,

        department: team.departmentId
          ? {
              id: team.departmentId._id,
              name: team.departmentId.name,
            }
          : null,
      },

      managerOptions,

      departmentOptions,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      teamId: string;
    }>;
  },
) {
  try {
    await connectDB();
    const session = await auth();
    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { teamId } = await params;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return NextResponse.json(
        { message: "Invalid teamId id" },
        { status: 400 },
      );
    }

    const { name, description, managerId, departmentId, status } =
      await req.json();

    if (!name?.trim()) {
      return NextResponse.json(
        { message: "Team name is required" },
        { status: 400 },
      );
    }

    if (!managerId) {
      return NextResponse.json(
        { message: "Manager is required" },
        { status: 400 },
      );
    }

    if (!departmentId) {
      return NextResponse.json(
        { message: "Department is required" },
        { status: 400 },
      );
    }

    if (!["ACTIVE", "ARCHIVED"].includes(status)) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    const team = await Team.findOne({
      _id: teamId,
      companyId: session.user.companyId,
    });

    if (!team) {
      return NextResponse.json({ message: "Team not found" }, { status: 404 });
    }

    const manager = await Membership.findOne({
      companyId: session.user.companyId,
      userId: managerId,
      role: "MANAGER",
      status: "ACTIVE",
    });

    if (!manager) {
      return NextResponse.json(
        { message: "Selected manager not found" },
        { status: 400 },
      );
    }
    const department = await departmentModel.findOne({
      _id: departmentId,
      companyId: session.user.companyId,
    });

    if (!department) {
      return NextResponse.json(
        { message: "Department not found" },
        { status: 400 },
      );
    }
    const duplicate = await Team.findOne({
      companyId: session.user.companyId,
      name: name.trim(),
      _id: { $ne: teamId },
    });

    if (duplicate) {
      return NextResponse.json(
        { message: "Team name already exists" },
        { status: 400 },
      );
    }

    team.name = name.trim();
    team.description = description.trim() || "";
    team.managerId = managerId;
    team.departmentId = departmentId;
    team.status = status;

    await team.save();

    await team.populate("managerId", "name email");
    await team.populate("departmentId", "name");

    return NextResponse.json({
      success: true,
      message: "Team updated successfully",

      team: {
        _id: team._id,
        name: team.name,
        description: team.description,
        status: team.status,

        manager: team.managerId
          ? {
              id: (team.managerId as any)._id,
              name: (team.managerId as any).name,
              email: (team.managerId as any).email,
            }
          : null,

        department: team.departmentId
          ? {
              id: (team.departmentId as any)._id,
              name: (team.departmentId as any).name,
            }
          : null,
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
