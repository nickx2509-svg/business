import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../../../lib/db";
import { auth } from "../../../../../../../auth";
import departmentModel from "../../../../../../../model/department.model";
import Project from "../../../../../../../model/project.model";


type RouteParams = {
  params: Promise<{
    departmentId: string;
    projectId: string;
  }>;
};

export async function POST(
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

    const { departmentId, projectId } = await params;

    if (!departmentId || !projectId) {
      return NextResponse.json(
        {
          success: false,
          message: "Department ID and Project ID are required",
        },
        { status: 400 },
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(departmentId) ||
      !mongoose.Types.ObjectId.isValid(projectId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid department ID or project ID",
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
    const projectObjectId = new mongoose.Types.ObjectId(projectId);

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

    const project = await Project.findOne({
      _id: projectObjectId,
      companyId: companyObjectId,
    });

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found",
        },
        { status: 404 },
      );
    }

    if (
      project.departmentId &&
      project.departmentId.toString() !== departmentId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This project is already assigned to another department",
        },
        { status: 409 },
      );
    }

    if (
      project.departmentId &&
      project.departmentId.toString() === departmentId
    ) {
      return NextResponse.json(
        {
          success: true,
          message: "Project is already connected to this department",
          project: {
            _id: project._id.toString(),
            name: project.name,
            departmentId,
            assigned: true,
          },
        },
        { status: 200 },
      );
    }

    project.departmentId = departmentObjectId;

    await project.save();

    return NextResponse.json(
      {
        success: true,
        message: "Project connected to department successfully",
        project: {
          _id: project._id.toString(),
          name: project.name,
          departmentId,
          assigned: true,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("CONNECT PROJECT TO DEPARTMENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to connect project to department",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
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

    const { departmentId, projectId } = await params;

    if (!departmentId || !projectId) {
      return NextResponse.json(
        {
          success: false,
          message: "Department ID and Project ID are required",
        },
        { status: 400 },
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(departmentId) ||
      !mongoose.Types.ObjectId.isValid(projectId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid department ID or project ID",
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
    const projectObjectId = new mongoose.Types.ObjectId(projectId);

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

    const project = await Project.findOne({
      _id: projectObjectId,
      companyId: companyObjectId,
    });

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found",
        },
        { status: 404 },
      );
    }

    if (!project.departmentId) {
      return NextResponse.json(
        {
          success: false,
          message: "This project is not connected to any department",
        },
        { status: 409 },
      );
    }

    if (project.departmentId.toString() !== departmentId) {
      return NextResponse.json(
        {
          success: false,
          message: "This project is not connected to this department",
        },
        { status: 409 },
      );
    }

    project.departmentId = null;

    await project.save();

    return NextResponse.json(
      {
        success: true,
        message: "Project disconnected from department successfully",
        project: {
          _id: project._id.toString(),
          name: project.name,
          departmentId: null,
          assigned: false,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("DISCONNECT PROJECT FROM DEPARTMENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to disconnect project from department",
      },
      { status: 500 },
    );
  }
}