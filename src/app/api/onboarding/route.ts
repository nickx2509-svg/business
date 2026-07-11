// api/onboarding/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../auth";
import connectDB from "../../../lib/db";
import Company from "../../../model/company.model";
import Membership from "../../../model/membership.model";

export const POST = async (req: NextRequest) => {
  try {
    // ===============================
    // 1️⃣ READ SESSION
    // ===============================
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // ===============================
    // 2️⃣ REQUEST BODY
    // ===============================
    const { companyName } = await req.json();
    if (!companyName) {
      return NextResponse.json(
        { error: "Company name is required" },
        { status: 400 },
      );
    }

    // ===============================
    // 3️⃣ CONNECT DB
    // ===============================
    await connectDB();

    // ===============================
    // 4️⃣ CREATE COMPANY
    // ===============================
    const company = await Company.create({
      name: companyName,
      ownerId: userId,
      plan: "FREE",
      status: "TRIAL",
      maxUsers: 3,
      maxManagers: 1,
    });

    // ===============================
    // 5️⃣ CREATE ADMIN MEMBERSHIP
    // ===============================
    await Membership.create({
      userId,
      companyId: company._id,
      role: "ADMIN",
      status: "ACTIVE",
    });

    // ===============================
    // 6️⃣ RESPONSE
    // ===============================
    return NextResponse.json(
      {
        success: true,
        companyId: company._id.toString(),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("❌ Onboarding error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
