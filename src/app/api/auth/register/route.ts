import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import User from "../../../../model/user.model";

export const POST = async (req: NextRequest) => {
  try {
    // ===============================
    // 1️⃣ READ BODY
    // ===============================
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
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

    // ===============================
    // 2️⃣ CONNECT DB
    // ===============================
    await connectDB();

    const normalizedEmail = email.toLowerCase().trim();

    // ===============================
    // 3️⃣ CHECK EXISTING USER
    // ===============================
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 },
      );
    }

    // ===============================
    // 4️⃣ CREATE USER (IDENTITY ONLY)
    // ===============================
    await User.create({
      name,
      email: normalizedEmail,
      password,
      status: "ACTIVE",
    });

    // ===============================
    // 5️⃣ RESPONSE
    // ===============================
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
