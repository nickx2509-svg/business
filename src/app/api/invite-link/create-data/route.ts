import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import departmentModel from "../../../../model/department.model";
import Team from "../../../../model/team.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = session.user.companyId;
    const teams = await Team.find({
      companyId,
      status: "ACTIVE",
    })
      .select("_id name departmentId")
      .sort({ name: 1 });

    const departmentIds = [
      ...new Set(
        teams
          .filter((team) => team.departmentId)
          .map((team) => team.departmentId.toString()),
      ),
    ];

    const departments = await departmentModel
      .find({
        companyId,
        _id: {
          $in: departmentIds,
        },
      })
      .select("_id name")
      .sort({ name: 1 });

    return NextResponse.json({
      companyUsesDepartments: departments.length > 0,

      departments,

      teams,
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
