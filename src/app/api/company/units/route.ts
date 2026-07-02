import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import Team from "../../../../model/team.model";
import { auth } from "../../../../auth";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.companyId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const units = await Team.find({
      companyId: session.user.companyId,
    }).select("name");

    return NextResponse.json({
      units,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
