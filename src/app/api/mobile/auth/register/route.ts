import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import connectDB from "../../../../../lib/db";
import User from "../../../../../model/user.model";
import { createMobileAccessToken } from "../../../../../lib/mobile/mobile-auth";

export async function POST(req: NextRequest) {
  try {
    // =========================================
    // 1. READ BODY
    // =========================================

    const body = await req.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.toLowerCase().trim()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    // =========================================
    // 2. VALIDATION
    // =========================================

    if (!name || !email || !password) {
      return NextResponse.json(
        {
          error: "Name, email and password are required",
        },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          error: "Password must be at least 8 characters long",
        },
        { status: 400 },
      );
    }

    // =========================================
    // 3. CONNECT DATABASE
    // =========================================

    await connectDB();

    // =========================================
    // 4. CHECK EXISTING USER
    // =========================================

    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      return NextResponse.json(
        {
          error: "User already exists",
        },
        { status: 400 },
      );
    }

    // =========================================
    // 5. HASH PASSWORD
    // =========================================

    const hashedPassword = await bcrypt.hash(password, 12);

    // =========================================
    // 6. CREATE USER
    // =========================================

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      status: "ACTIVE",
    });

    // =========================================
    // 7. CREATE MOBILE ACCESS TOKEN
    // =========================================

    const accessToken = await createMobileAccessToken(
      user._id.toString(),
    );

    // =========================================
    // 8. RESPONSE
    // =========================================

    return NextResponse.json(
      {
        message: "User registered successfully",

        accessToken,

        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          status: user.status,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Mobile register API error:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 },
    );
  }
}