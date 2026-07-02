import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import Membership from "../../../../model/membership.model";
import { auth } from "../../../../auth";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.companyId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const people = await Membership.find({
      companyId: session.user.companyId,
    }).populate("userId", "name");

    return NextResponse.json({
      people,
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
