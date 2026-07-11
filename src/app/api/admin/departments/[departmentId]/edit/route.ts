import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../auth";
import connectDB from "../../../../../../lib/db";
import mongoose from "mongoose";
import departmentModel from "../../../../../../model/department.model";
import Membership from "../../../../../../model/membership.model";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      departmentId: string;
    }>;
  },
) {
  try {
    await connectDB();
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { departmentId } = await params;
    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return NextResponse.json(
        { message: "Invalid department id" },
        { status: 400 },
      );
    }
    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const department = await departmentModel
      .findOne({
        _id: departmentId,
        companyId,
      })
      .populate("headId", "name email")
      .lean();

    if (!department) {
      return NextResponse.json(
        { message: "Department not found" },
        { status: 404 },
      );
    }

    const managers = await Membership.find({
      companyId: session.user.companyId,
      role: "MANAGER",
      status: "ACTIVE",
    })
      .populate("userId", "name email")
      .lean();

    const headOptions = managers
      .filter((m: any) => m.userId)
      .map((m: any) => ({
        id: m.userId._id.toString(),
        label: m.userId.name,
      }));

    return NextResponse.json({
      department: {
        _id: department._id,
        name: department.name,
        description: department.description,
        budget: department.budget ?? null,
        status: department.status,
        head: department.headId
          ? {
              id: (department.headId as any)._id,
              name: (department.headId as any).name,
              email: (department.headId as any).email,
            }
          : null,
      },
      headOptions,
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
      departmentId: string;
    }>;
  },
) {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { departmentId } = await params;

    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return NextResponse.json(
        { message: "Invalid department id" },
        { status: 400 },
      );
    }

    const { name, description, headId, budget, status } = await req.json();

    const allowedStatuses = ["ACTIVE", "ARCHIVED"];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    if (!name?.trim()) {
      return NextResponse.json(
        { message: "Department name is required" },
        { status: 400 },
      );
    }

    if (!headId) {
      return NextResponse.json(
        { message: "Department head is required" },
        { status: 400 },
      );
    }

    if (budget !== null && budget !== undefined && Number(budget) < 0) {
      return NextResponse.json(
        { message: "Budget cannot be negative" },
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
        { status: 404 },
      );
    }
    const manager = await Membership.findOne({
      companyId: session.user.companyId,
      userId: headId,
      role: "MANAGER",
      status: "ACTIVE",
    });

    if (!manager) {
      return NextResponse.json(
        { message: "Invalid department head" },
        { status: 400 },
      );
    }

    department.name = name.trim();

    department.description = description?.trim() || "";
    department.headId = headId;

    department.budget = budget;

    department.status = status;

    await department.save();

    await department.populate("headId", "name email");

    return NextResponse.json({
      success: true,
      message: "Department updated successfully",

      department: {
        _id: department._id,
        name: department.name,
        description: department.description,
        budget: department.budget,
        status: department.status,

        head: department.headId
          ? {
              id: (department.headId as any)._id,
              name: (department.headId as any).name,
              email: (department.headId as any).email,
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
