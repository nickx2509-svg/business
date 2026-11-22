import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import departmentModel from "../../../../../../model/department.model";
import Project from "../../../../../../model/project.model";


type RouteParams = {
  params: Promise<{
    departmentId: string;
  }>;
};

export async function GET(
  req: NextRequest,
  { params }: RouteParams,
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorised",
        },
        { status: 401 },
      );
    }

    const { departmentId } = await params;

    if (!departmentId) {
      return NextResponse.json(
        {
          success: false,
          message: "Department ID is required",
        },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid department ID",
        },
        { status: 400 },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        {
          success: false,
          message: "No company context found",
        },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid company ID",
        },
        { status: 400 },
      );
    }

    const companyObjectId = new mongoose.Types.ObjectId(companyId);
    const departmentObjectId = new mongoose.Types.ObjectId(departmentId);

    const department = await departmentModel.findOne({
      _id: departmentObjectId,
      companyId: companyObjectId,
    })
      .select("_id name companyId")
      .lean();

    if (!department) {
      return NextResponse.json(
        {
          success: false,
          message: "Department not found",
        },
        { status: 404 },
      );
    }

    const projects = await Project.find({
      companyId: companyObjectId,
      departmentId: departmentObjectId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        department: {
          _id: String(department._id),
          name: department.name,
        },
        projects: projects.map((project) => ({
          _id: String(project._id),
          name: project.title,
          description: project.description ?? "",
          status: project.status,
          departmentId: project.departmentId
            ? String(project.departmentId)
            : null,
          assigned: true,
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET DEPARTMENT PROJECTS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch department projects",
      },
      { status: 500 },
    );
  }
}