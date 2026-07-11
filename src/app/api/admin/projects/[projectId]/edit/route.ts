import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../auth";
import connectDB from "../../../../../../lib/db";
import mongoose from "mongoose";
import Project from "../../../../../../model/project.model";
import Membership from "../../../../../../model/membership.model";
import departmentModel from "../../../../../../model/department.model";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { projectId } = await params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return NextResponse.json(
        { message: "Invalid department id" },
        { status: 400 },
      );
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const project = await Project.findOne({
      _id: projectId,
      companyId,
    })
      .populate("ownerId", "name email")
      .populate("departmentId", "name")
      .lean();

    if (!project) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 },
      );
    }
    const owner = await Membership.find({
      companyId,
      role: { $in: ["ADMIN", "MANAGER"] },
      status: "ACTIVE",
    }).populate("userId", "name email");
    const ownerOptions = owner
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
      .select("name");

    const departmentOptions = departments.map((d: any) => ({
      id: d._id.toString(),
      label: d.name,
    }));

    return NextResponse.json({
      project: {
        _id: project._id,

        title: project.title ?? "",

        description: project.description ?? "",

        ownerId: project.ownerId ? (project.ownerId as any)._id.toString() : "",

        departmentId: project.departmentId
          ? (project.departmentId as any)._id.toString()
          : "",

        priority: project.priority ?? "MEDIUM",

        status: project.status ?? "ACTIVE",

        budget: project.budget ?? 0,

        startDate: project.startDate ?? null,

        endDate: project.endDate ?? null,
      },

      ownerOptions,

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
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();
    const session = await auth();
    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return NextResponse.json(
        { message: "Invalid teamId id" },
        { status: 400 },
      );
    }

    const {
      title,
      description,
      ownerId,
      departmentId,
      priority,
      status,
      budget,
      startDate,
      endDate,
    } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json(
        { message: "Project title is required" },
        { status: 400 },
      );
    }

    if (!ownerId) {
      return NextResponse.json(
        { message: "Owner is required" },
        { status: 400 },
      );
    }

    if (!departmentId) {
      return NextResponse.json(
        { message: "Department is required" },
        { status: 400 },
      );
    }

    if (budget !== null && budget !== undefined && Number(budget) < 0) {
      return NextResponse.json(
        { message: "Budget cannot be negative" },
        { status: 400 },
      );
    }

    if (
      !["DRAFT", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"].includes(status)
    ) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    if (!["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(priority)) {
      return NextResponse.json(
        { message: "Invalid priority" },
        { status: 400 },
      );
    }

    const project = await Project.findOne({
      _id: projectId,
      companyId: session.user.companyId,
    });

    if (!project) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 },
      );
    }

    const owner = await Membership.findOne({
      companyId: session.user.companyId,
      userId: ownerId,
      role: { $in: ["ADMIN", "MANAGER"] },
      status: "ACTIVE",
    });

    if (!owner) {
      return NextResponse.json({ message: "Owner not found" }, { status: 400 });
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

    const duplicate = await Project.findOne({
      companyId: session.user.companyId,
      title: title.trim(),
      _id: { $ne: projectId },
    });

    if (duplicate) {
      return NextResponse.json(
        { message: "Project title already exists" },
        { status: 400 },
      );
    }

    project.title = title.trim();

    project.description = description.trim() || "";

    project.ownerId = ownerId;

    project.departmentId = departmentId;

    project.priority = priority;

    project.status = status;

    project.budget = Number(budget) || 0;

    project.startDate = startDate || null;

    project.endDate = endDate || null;

    await project.save();

    await project.populate("ownerId", "name email");

    await project.populate("departmentId", "name");

    return NextResponse.json({
      success: true,
      message: "Project updated successfully",

      project: {
        _id: project._id,

        title: project.title,

        description: project.description,

        priority: project.priority,

        status: project.status,

        budget: project.budget,

        startDate: project.startDate,

        endDate: project.endDate,

        owner: project.ownerId
          ? {
              id: (project.ownerId as any)._id,
              name: (project.ownerId as any).name,
              email: (project.ownerId as any).email,
            }
          : null,

        department: project.departmentId
          ? {
              id: (project.departmentId as any)._id,
              name: (project.departmentId as any).name,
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
