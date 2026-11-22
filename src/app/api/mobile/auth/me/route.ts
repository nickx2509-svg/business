import { NextRequest, NextResponse } from "next/server";

import connectDB from "../../../../../lib/db";
import User from "../../../../../model/user.model";
import Membership from "../../../../../model/membership.model";
import { verifyMobileAccessToken } from "../../../../../lib/mobile/mobile-auth";


export async function GET(req: NextRequest) {
  console.log("🔥🔥🔥 MOBILE ME ROUTE HIT 🔥🔥🔥");
  try {
    // =========================================
    // 1. READ AUTHORIZATION HEADER
    // =========================================

    const authorization = req.headers.get("authorization");

    if (!authorization) {
      return NextResponse.json(
        {
          error: "Authentication required",
        },
        { status: 401 },
      );
    }

    // =========================================
    // 2. CHECK BEARER TOKEN
    // =========================================

    if (!authorization.startsWith("Bearer ")) {
      return NextResponse.json(
        {
          error: "Invalid authorization format",
        },
        { status: 401 },
      );
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      return NextResponse.json(
        {
          error: "Authentication token is missing",
        },
        { status: 401 },
      );
    }

    // =========================================
    // 3. VERIFY TOKEN
    // =========================================

    let decoded;

    try {
      decoded = await verifyMobileAccessToken(token);
    } catch {
      return NextResponse.json(
        {
          error: "Invalid or expired token",
        },
        { status: 401 },
      );
    }

    // =========================================
    // 4. CONNECT DATABASE
    // =========================================

    await connectDB();

    // =========================================
    // 5. GET CURRENT USER
    // =========================================

    const user = await User.findById(decoded.userId)
      .select("-password")
      .lean();

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        { status: 401 },
      );
    }

    // =========================================
    // 6. CHECK USER STATUS
    // =========================================

    if (user.status === "DISABLED") {
      return NextResponse.json(
        {
          error: "Your account is disabled",
        },
        { status: 403 },
      );
    }

    // =========================================
    // 7. GET CURRENT MEMBERSHIP
    // =========================================

    const membership = await Membership.findOne({
      userId: user._id,
      status: "ACTIVE",
    })
      .sort({ createdAt: -1 })
      .lean();

    // =========================================
    // 8. BUILD CURRENT USER CONTEXT
    // =========================================

    const companyId = membership?.companyId
      ? membership.companyId.toString()
      : null;

    const role = membership?.role ?? null;

    // =========================================
    // 9. RESPONSE
    // =========================================

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        status: user.status,

        companyId,
        role,
      },
    });
  } catch (error) {
    console.error("Mobile /me API error:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 },
    );
  }
}