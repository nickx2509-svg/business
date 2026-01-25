import { auth } from "@/auth";
import connectDB from "@/lib/db";
import User from "@/model/user.model";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    // Get session
    const session = await auth();

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }

    // Connect to database
    await connectDB();

    // Get current user to find their company
    const currentUser = await User.findById(session.user.id).select(
      "companyId",
    );

    if (!currentUser || !currentUser.companyId) {
      return NextResponse.json({ error: "No company found" }, { status: 404 });
    }

    // Get all users from the same company
    const users = await User.find({ companyId: currentUser.companyId })
      .select("name email role status image createdAt")
      .sort({ createdAt: -1 });

    return NextResponse.json({ users }, { status: 200 });
  } catch (error) {
    console.error("❌ API/USERS ERROR:", error);
    return NextResponse.json(
      {
        error: "Failed to load users",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
};
