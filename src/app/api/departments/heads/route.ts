import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Membership from "../../../../model/membership.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 400 });
    }

    const heads = await Membership.find({
      companyId: session.user.companyId,
      status: "ACTIVE",
    })
      .populate("userId", "name email avatar")
      .lean();

    const formattedHeads = heads.map((member: any) => ({
      _id: member.userId?._id?.toString(),

      name: member.userId?.name || "Unknown",

      email: member.userId?.email || "",
    }));
    return NextResponse.json(formattedHeads);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
