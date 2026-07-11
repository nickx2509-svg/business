import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import connectDB from "../../../../../lib/db";
import Membership from "../../../../../model/membership.model";

export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const managers = await Membership.find({
      companyId: session.user.companyId,
      role: "MANAGER",
      status: "ACTIVE",
    })
      .populate("userId", "name email image")
      .sort({
        createdAt: 1,
      })
      .lean();

    const options = managers
      .filter((m: any) => m.userId)
      .map((m: any) => ({
        id: m.userId._id,

        label: m.userId.name,

        email: m.userId.email,

        avatar: m.userId.image,
      }));

    options.sort((a, b) => a.label.localeCompare(b.label));

    return NextResponse.json({
      managers: options,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
