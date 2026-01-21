import connectDB from "@/lib/db";
import Company from "@/model/company.model";
import User from "@/model/user.model";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    const { email, password, name, companyName } = await req.json();

    // 1. Validate input
    if (!email || !password || !name || !companyName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 },
      );
    }

    await connectDB();

    const normalizedEmail = email.toLowerCase();

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 },
      );
    }

    // 3. Create Company first
    const company = await Company.create({
      name: companyName,
      plan: "FREE",
      status: "TRIAL",
      maxUsers: 3,
      maxManagers: 1,
    });

    // 4. Create Admin User
    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: "ADMIN",
      companyId: company._id,
      status: "ACTIVE",
    });

    // 5. Set company owner
    company.ownerId = user._id;
    await company.save();

    // 6. Return success
    return NextResponse.json(
      { message: "User registered successfully" },
      { status: 201 },
    );
  } catch (error) {
    console.error("Register API error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
