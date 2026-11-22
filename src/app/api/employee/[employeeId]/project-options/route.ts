import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import Membership from "../../../../../model/membership.model";
import User from "../../../../../model/user.model";
import Project from "../../../../../model/project.model";
import ProjectMember from "../../../../../model/projectMember.model";
import mongoose from "mongoose";
interface RouteContext {
  params: Promise<{
    employeeId: string;
  }>;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    await connectDB();

    const { employeeId } = await context.params;

    if (!employeeId) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID is required.",
        },
        { status: 400 },
      );
    }

    const employee = await User.findById(employeeId)
      .select("_id")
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
     * Fetch all projects belonging to the employee's company.
     *
     * Project uses "title", not "name".
     */
    const projects = await Project.find({
      companyId,
    })
      .select("_id title status ownerId")
      .populate({
        path: "ownerId",
        select: "name",
        model: User,
      })
      .sort({
        title: 1,
      })
      .lean();

    /*
     * ProjectMember does not contain companyId.
     * Company isolation is already guaranteed by the
     * employee's company and the project's companyId.
     */
    const connectedProjectMemberships = await ProjectMember.find({
      userId: employeeId,
    })
      .select("projectId")
      .lean();

    const connectedProjectIds = new Set(
      connectedProjectMemberships.map((membership) =>
        String(membership.projectId),
      ),
    );

    const formattedProjects = projects.map((project) => {
      const populatedOwner =
        project.ownerId &&
        typeof project.ownerId === "object" &&
        "name" in project.ownerId
          ? project.ownerId
          : null;

      return {
        _id: String(project._id),

        // Project model field is "title".
        // The frontend contract still expects "name".
        name: String(project.title ?? ""),

        owner: populatedOwner
          ? {
              name: String(populatedOwner.name ?? ""),
            }
          : null,

        status: String(project.status ?? "DRAFT"),

        connected: connectedProjectIds.has(String(project._id)),
      };
    });

    return NextResponse.json(
      {
        success: true,
        projects: formattedProjects,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error(
      "GET /api/employees/[employeeId]/project-options error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load project options.",
      },
      { status: 500 },
    );
  }
}