import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Project from "../../../../model/project.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const projects = await Project.find({
      companyId,
      approvalStatus: "PENDING",
      isArchived: false,
    })
      .populate("ownerId", "name email")
      .sort({ createdAt: -1 });

    const formatted = projects.map((project: any) => ({
      _id: project._id,

      title: project.title,

      description: project.description,

      priority: project.priority,

      status: project.status,

      approvalStatus: project.approvalStatus,

      tags: project.tags || [],

      requestedBy: project.ownerId?.name || "Unknown User",

      createdAt: project.createdAt
        ? new Date(project.createdAt).toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "",
    }));

    return NextResponse.json({
      projects: formatted,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
