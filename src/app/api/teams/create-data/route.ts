import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";

import User from "../../../../model/user.model";
import departmentModel from "../../../../model/department.model";
import Membership from "../../../../model/membership.model";
import { auth } from "../../../../lib/auth/session";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // ----------------------------
    // ADMIN
    // ----------------------------

    if (session.user.role === "ADMIN") {
      const departments = await departmentModel
        .find({
          companyId: session.user.companyId,
        })
        .select("_id name")
        .sort({ name: 1 });

      const employees = await Membership.find({
        companyId: session.user.companyId,
        role: {
          $in: ["EMPLOYEE", "MANAGER"],
        },
      })
        .populate({
          path: "userId",
          select: "name email image",
        })
        .select("role departmentId userId")
        .sort({ createdAt: 1 });

      const managers = await Membership.find({
        companyId: session.user.companyId,
        role: "MANAGER",
      })
        .populate({
          path: "userId",
          select: "name email image",
        })
        .select("userId role departmentId")
        .sort({ createdAt: 1 });

      console.log("Departments:", departments);
      console.log("Employees:", employees);

      return NextResponse.json({
        role: session.user.role,

        companyUsesDepartments: departments.length > 0,

        departments,

        managers,

        employees,
      });
    }

    // ----------------------------
    // MANAGER
    // ----------------------------

    const membership = await Membership.findOne({
      userId: session.user.id,
      companyId: session.user.companyId,
    });

    let department = null;

    if (membership?.departmentId) {
      department = await departmentModel.findById(membership.departmentId);
    }

    const memberships = await Membership.find({
      companyId: session.user.companyId,
      role: {
        $in: ["EMPLOYEE", "MANAGER"],
      },
    })
      .populate("userId", "name email")
      .select("role departmentId userId")
      .sort({ createdAt: 1 });

    const employees = memberships.map((m: any) => ({
      _id: m.userId._id,
      name: m.userId.name,
      email: m.userId.email,
      role: m.role,
    }));

    const departments = await departmentModel
      .find({
        companyId: session.user.companyId,
      })
      .select("_id name");

    return NextResponse.json({
      role: session.user.role,

      companyUsesDepartments: departments.length > 0,

      departments,

      department,

      employees,
    });
  } catch (error) {
    console.log(error);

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
