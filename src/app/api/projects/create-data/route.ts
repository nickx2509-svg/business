import { NextResponse } from "next/server";

import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";

import Membership from "../../../../model/membership.model";
import departmentModel from "../../../../model/department.model";
import Team from "../../../../model/team.model";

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

    // ===================================================
    // DEPARTMENTS
    // ===================================================

    const departments = await departmentModel
      .find({
        companyId: session.user.companyId,
      })
      .select("_id name")
      .sort({ name: 1 });

    // ===================================================
    // TEAMS
    // ===================================================

    const teams = await Team.find({
      companyId: session.user.companyId,
      status: "ACTIVE",
    })
      .select("_id name departmentId managerId")
      .sort({ name: 1 });

    // ===================================================
    // MEMBERS
    // ===================================================

    const memberships = await Membership.find({
      companyId: session.user.companyId,
      role: {
        $in: ["EMPLOYEE", "MANAGER"],
      },
    })
      .populate({
        path: "userId",
        select: "name email image",
      })
      .select("userId role departmentId")
      .sort({ createdAt: 1 });

    const members = memberships.map((m: any) => ({
      _id: m.userId._id,
      name: m.userId.name,
      email: m.userId.email,
      image: m.userId.image,
      role: m.role,
      departmentId: m.departmentId,
    }));

    // ===================================================
    // ADMIN
    // ===================================================

    if (session.user.role === "ADMIN") {
      const heads = await Membership.find({
        companyId: session.user.companyId,
        role: {
          $in: ["ADMIN", "MANAGER"],
        },
      })
        .populate({
          path: "userId",
          select: "name email image",
        })
        .select("userId role departmentId")
        .sort({ createdAt: 1 });

      const projectHeads = heads.map((m: any) => ({
        _id: m.userId._id,
        name: m.userId.name,
        email: m.userId.email,
        image: m.userId.image,
        role: m.role,
      }));

      return NextResponse.json({
        role: "ADMIN",

        companyUsesDepartments: departments.length > 0,

        departments,

        teams,

        members,

        projectHeads,
      });
    }

    // ===================================================
    // MANAGER
    // ===================================================

    return NextResponse.json({
      role: "MANAGER",

      companyUsesDepartments: departments.length > 0,

      departments,

      teams,

      members,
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
