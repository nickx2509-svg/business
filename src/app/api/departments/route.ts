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

export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 404 });
    }
    const userId = session.user.id;
    const companyId = session.user.companyId;
    const role = session.user.role;

    if (!companyId) {
      return NextResponse.json({ error: "no company found" }, { status: 404 });
    }
    const department = await departmentModel
      .find({
        companyId,
      })
      .select("name description status budget");
  } catch (err: any) {
    return NextResponse.json(
      { error: "Internal server Error", err },
      { status: 500 },
    );
  }
};
