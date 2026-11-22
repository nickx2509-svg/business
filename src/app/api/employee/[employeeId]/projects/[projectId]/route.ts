import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import User from "../../../../../../model/user.model";
import Membership from "../../../../../../model/membership.model";
import Project from "../../../../../../model/project.model";
import ProjectMember from "../../../../../../model/projectMember.model";
import mongoose from 'mongoose'
import ProjectEvent from "../../../../../../model/projectEvent";
interface RouteContext {
  params: Promise<{
    employeeId: string;
    projectId: string;
  }>;
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await connectDB();

    const { employeeId, projectId } = await context.params;

    if (!employeeId || !projectId) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID and project ID are required.",
        },
        { status: 400 },
      );
    }

    if (
      !mongoose.isValidObjectId(employeeId) ||
      !mongoose.isValidObjectId(projectId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID or project ID.",
        },
        { status: 400 },
      );
    }

    /*
     * Until authentication is connected to this route,
     * we accept assignedByUserId from the request body.
     *
     * The frontend should send the ID of the admin/manager
     * performing the connection.
     */
    let body: { assignedByUserId?: string } = {};

    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const assignedByUserId = body.assignedByUserId;

    if (
      !assignedByUserId ||
      !mongoose.isValidObjectId(assignedByUserId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "assignedByUserId is required.",
        },
        { status: 400 },
      );
    }

    /*
     * Verify the employee.
     */
    const employee = await User.findById(employeeId)
      .select("_id name")
      .lean();

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 },
      );
    }

    /*
     * Verify the assigning user.
     */
    const assigningUser = await User.findById(assignedByUserId)
      .select("_id name")
      .lean();

    if (!assigningUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Assigning user not found.",
        },
        { status: 404 },
      );
    }

    /*
     * Find the employee's active company membership.
     */
    const employeeMembership = await Membership.findOne({
      userId: employeeId,
      status: "ACTIVE",
    })
      .select("companyId")
      .lean();

    if (!employeeMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "Active employee membership not found.",
        },
        { status: 404 },
      );
    }

    const companyId = employeeMembership.companyId;

    /*
     * Verify that the assigning user belongs to the same company.
     */
    const assigningUserMembership = await Membership.findOne({
      userId: assignedByUserId,
      companyId,
      status: "ACTIVE",
    })
      .select("_id")
      .lean();

    if (!assigningUserMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "Assigning user is not an active member of this company.",
        },
        { status: 403 },
      );
    }

    /*
     * Verify that the project belongs to the employee's company.
     */
    const project = await Project.findOne({
      _id: projectId,
      companyId,
    })
      .select("_id title status")
      .lean();

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found in the employee's company.",
        },
        { status: 404 },
      );
    }

    /*
     * Prevent duplicate project membership.
     */
    const existingMembership = await ProjectMember.findOne({
      userId: employeeId,
      projectId,
    })
      .select("_id")
      .lean();

    if (existingMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee is already connected to this project.",
        },
        { status: 409 },
      );
    }

    /*
     * Create the project membership.
     *
     * Do not include companyId because ProjectMember
     * does not define that field.
     */
    const projectMember = await ProjectMember.create({
      userId: employeeId,
      projectId,
      assignedByUserId,
    });

    /*
     * Record the project event.
     */
    await ProjectEvent.create({
      companyId,
      projectId,
      actorUserId: assignedByUserId,
      actorType: "USER",
      type: "PROJECT_MEMBER_ADDED",
      message: `${employee.name} was added to project "${project.title}".`,
      targetUserId: employeeId,
      meta: {
        projectMemberId: String(projectMember._id),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee connected to project successfully.",
        projectMember: {
          _id: String(projectMember._id),
          userId: String(projectMember.userId),
          projectId: String(projectMember.projectId),
          assignedByUserId: String(projectMember.assignedByUserId),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "POST /api/employee/[employeeId]/projects/[projectId] error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to connect employee to project.",
      },
      { status: 500 },
    );
  }
}


export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await connectDB();

    const { employeeId, projectId } = await context.params;

    if (!employeeId || !projectId) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID and project ID are required.",
        },
        { status: 400 },
      );
    }

    if (
      !mongoose.isValidObjectId(employeeId) ||
      !mongoose.isValidObjectId(projectId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID or project ID.",
        },
        { status: 400 },
      );
    }

    let body: { assignedByUserId?: string } = {};

    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const assignedByUserId = body.assignedByUserId;

    if (
      !assignedByUserId ||
      !mongoose.isValidObjectId(assignedByUserId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "assignedByUserId is required.",
        },
        { status: 400 },
      );
    }

    const employee = await User.findById(employeeId)
      .select("_id name")
      .lean();

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 },
      );
    }

    const employeeMembership = await Membership.findOne({
      userId: employeeId,
      status: "ACTIVE",
    })
      .select("companyId")
      .lean();

    if (!employeeMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "Active employee membership not found.",
        },
        { status: 404 },
      );
    }

    const companyId = employeeMembership.companyId;

    const assigningUserMembership = await Membership.findOne({
      userId: assignedByUserId,
      companyId,
      status: "ACTIVE",
    })
      .select("_id")
      .lean();

    if (!assigningUserMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "Assigning user is not an active member of this company.",
        },
        { status: 403 },
      );
    }

    const project = await Project.findOne({
      _id: projectId,
      companyId,
    })
      .select("_id title")
      .lean();

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found in the employee's company.",
        },
        { status: 404 },
      );
    }

    const deletedMembership = await ProjectMember.findOneAndDelete({
      userId: employeeId,
      projectId,
    });

    if (!deletedMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee is not connected to this project.",
        },
        { status: 404 },
      );
    }

    await ProjectEvent.create({
      companyId,
      projectId,
      actorUserId: assignedByUserId,
      actorType: "USER",
      type: "PROJECT_MEMBER_REMOVED",
      message: `${employee.name} was removed from project "${project.title}".`,
      targetUserId: employeeId,
      meta: {
        projectMemberId: String(deletedMembership._id),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee disconnected from project successfully.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(
      "DELETE /api/employee/[employeeId]/projects/[projectId] error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to disconnect employee from project.",
      },
      { status: 500 },
    );
  }
}