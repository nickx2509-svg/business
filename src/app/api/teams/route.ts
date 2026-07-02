// api/teams/route.ts

import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import { auth } from "../../../auth";
import { createTeamSchema } from "../../../lib/validator/team_schema";
import Team from "../../../model/team.model";
import departmentModel from "../../../model/department.model";
import Membership from "../../../model/membership.model";

export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "unauthorised" }, { status: 400 });
    }
    if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json();

    const result = createTeamSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.flatten() },
        { status: 400 },
      );
    }

    const status = session.user.role === "ADMIN" ? "ACTIVE" : "PENDING";

    let managerId = session.user.id;

    if (session.user.role === "ADMIN") {
      managerId = result.data.managerId;
    }

    if (session.user.role === "MANAGER") {
      managerId = session.user.id;
    }

    let departmentId = result.data.departmentId;
    if (session.user.role === "MANAGER") {
      const manager = await Membership.findOne({
        userId: session.user.id,
        companyId: session.user.companyId,
      });

      if (manager?.departmentId) {
        departmentId = manager.departmentId;
      }
    }

    if (session.user.role === "ADMIN") {
      if (departmentId) {
      }

      const managerMembership = await Membership.findOne({
        userId: managerId,
        companyId: session.user.companyId,
        role: "MANAGER",
      });

      if (!managerMembership) {
        return NextResponse.json(
          {
            error: "Invalid team head.",
          },
          {
            status: 400,
          },
        );
      }

      if (departmentId) {
        const department = await departmentModel.findOne({
          _id: departmentId,
          companyId: session.user.companyId,
        });

        if (!department) {
          return NextResponse.json(
            {
              error: "Department not found.",
            },
            {
              status: 404,
            },
          );
        }
      }
      if (result.data.memberIds?.length) {
        const count = await Membership.countDocuments({
          companyId: session.user.companyId,
          userId: {
            $in: result.data.memberIds,
          },
        });

        if (count !== result.data.memberIds.length) {
          return NextResponse.json(
            {
              error: "Invalid members selected.",
            },
            {
              status: 400,
            },
          );
        }
      }

      console.log("departmentId =", departmentId);
      console.log("managerId =", managerId);
      console.log("Team schema =", Team.schema.path("departmentId")?.options);

      const team = await Team.create({
        companyId: session.user.companyId,

        departmentId,

        managerId,

        name: result.data.name,

        description: result.data.description,

        memberIds: result.data.memberIds || [],

        status,
      });
      console.log("SESSION:", session);

      return NextResponse.json(team, { status: 201 });
    }
  } catch (error) {
    console.log("Api Team create api error: ", error);
    return NextResponse.json(
      { error: "Internal sever Error in team Post create API" },
      { status: 500 },
    );
  }
};
export async function GET() {
  await connectDB();

  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let teams;

  if (session.user.role === "ADMIN") {
    teams = await Team.find({
      companyId: session.user.companyId,
    }).populate("managerId", "name email");
  } else if (session.user.role === "MANAGER") {
    teams = await Team.find({
      companyId: session.user.companyId,
    })
      .populate("managerId", "name email")
      .populate("departmentId", "name");
  } else {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formattedTeams = teams.map((team: any) => ({
    _id: team._id,

    name: team.name,

    description: team.description || "No description",

    manager: team.managerId?.name || "Unknown Manager",

    department: team.departmentId?.name ?? null,

    members: 0,

    activeTasks: 0,

    productivity: 0,

    status: team.status || "Stable",
  }));

  return NextResponse.json(formattedTeams);
}
