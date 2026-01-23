import connectDB from "@/lib/db";
import Company from "@/model/company.model";
import User from "@/model/user.model";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

export const POST = async (req: NextRequest) => {
  try {
    // 1. Get session (logged-in user)
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // 2. Parse body
    const { companyName } = await req.json();

    // 3. Validate input
    if (!companyName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    await connectDB();

    // 4. Get user from DB
    const user = await User.findById(userId);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 5. Prevent double onboarding
    if (user.companyId) {
      return NextResponse.json(
        { error: "User already onboarded" },
        { status: 400 },
      );
    }

    // 6. Create Company
    const company = await Company.create({
      name: companyName,
      // companySize,
      // industry,
      ownerId: user._id,
      plan: "FREE",
      status: "TRIAL",
      maxUsers: 3,
      maxManagers: 1,
    });

    // 7. Update User with companyId
    user.companyId = company._id;
    await user.save();

    // 8. Return success
    return NextResponse.json(
      {
        message: "Onboarding completed successfully",
        companyId: company._id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Onboarding API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
