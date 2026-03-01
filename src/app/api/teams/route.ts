import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { createTeamSchema } from "@/lib/validator/team_schema";
import Team from "@/model/team.model";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "unauthorised" }, { status: 400 });
    }
    if (session.user.role !== "MANAGER") {
      return NextResponse.json(
        { error: "Mananger only create the team" },
        { status: 400 },
      );
    }
    const body = await req.json();

    const result = createTeamSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.flatten() },
        { status: 400 },
      );
    }
    const team = await Team.create({
      companyId: session.user.companyId,
      name: result.data.name,
      description: result.data.description,
      managerId: session.user.id,
    });
    console.log("SESSION:", session);

    return NextResponse.json(team, { status: 201 });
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
    });
  } else if (session.user.role === "MANAGER") {
    teams = await Team.find({
      companyId: session.user.companyId,
      managerId: session.user.id,
    });
  } else {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(teams);
}
