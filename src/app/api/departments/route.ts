import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../auth";
import connectDB from "../../../lib/db";
import departmentModel from "../../../model/department.model";
import Membership from "../../../model/membership.model";
import Team from "../../../model/team.model";
import Project from "../../../model/project.model";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();

    // AUTH

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ONLY ADMIN & MANAGER

    if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
      return NextResponse.json(
        {
          error: "You don't have permission to create departments",
        },
        {
          status: 403,
        },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        {
          error: "Company not found",
        },
        {
          status: 400,
        },
      );
    }

    const { name, description, headId, status, budget } = await req.json();

    // VALIDATION

    if (!name?.trim()) {
      return NextResponse.json(
        {
          error: "Department name is required",
        },
        {
          status: 400,
        },
      );
    }

    const normalizedName = name.trim();

    // CHECK DUPLICATE

    const existingDepartment = await departmentModel.findOne({
      companyId,
      name: normalizedName,
    });

    if (existingDepartment) {
      return NextResponse.json(
        {
          error: "Department already exists",
        },
        {
          status: 400,
        },
      );
    }

    // CREATE

    const department = await departmentModel.create({
      companyId,

      createdBy: session.user.id,

      name: normalizedName,

      description: description?.trim() || "",

      headId: headId || null,

      status: status || "ACTIVE",

      budget: budget || null,
    });

    return NextResponse.json(
      {
        message: "Department created successfully",
        department,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    // -------------------------
    // AUTH
    // -------------------------

    if (!session?.user) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    // -------------------------
    // COMPANY
    // -------------------------

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        {
          error: "Company not found",
        },
        {
          status: 400,
        },
      );
    }

    // -------------------------
    // GET ALL DEPARTMENTS
    // -------------------------

    const departments = await departmentModel
      .find({
        companyId,
      })
      .populate({
        path: "headId",
        select: "name email avatar",
      })
      .sort({
        createdAt: -1,
      })
      .lean();

    // -------------------------
    // FORMAT RESPONSE
    // -------------------------

    const formattedDepartments = await Promise.all(
      departments.map(async (department: any) => {
        const employees = await Membership.countDocuments({
          companyId,
          departmentId: department._id,
          status: "ACTIVE",
        });

        const teams = await Team.countDocuments({
          companyId,
          departmentId: department._id,
        });

        const projects = await Project.countDocuments({
          companyId,
          departmentId: department._id,
        });

        const activeProjects = await Project.countDocuments({
          companyId,
          departmentId: department._id,
          status: "ACTIVE",
        });

        const completedProjects = await Project.countDocuments({
          companyId,
          departmentId: department._id,
          status: "COMPLETED",
        });

        return {
          _id: department._id,

          name: department.name,

          description: department.description,

          status: department.status,

          budget: department.budget,

          location: department.officeLocation,

          createdAt: department.createdAt,

          updatedAt: department.updatedAt,

          head: department.headId
            ? {
                id: department.headId._id,
                name: department.headId.name,
                email: department.headId.email,
                avatar: department.headId.avatar,
              }
            : null,

          employees,

          teams,

          projects,

          activeProjects,

          completedProjects,
        };
      }),
    );

    // -------------------------
    // RETURN
    // -------------------------

    return NextResponse.json(
      {
        departments: formattedDepartments,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
