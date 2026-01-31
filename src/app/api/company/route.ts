import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Company from "@/model/company.model";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (_req: NextRequest) => {
  try {
    // ===============================
    // 1️⃣ READ SESSION (ACTIVE CONTEXT)
    // ===============================
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const companyId = session.user.companyId;
    if (!companyId) {
      return NextResponse.json(
        { error: "No active company selected" },
        { status: 400 },
      );
    }

    // ===============================
    // 2️⃣ CONNECT DB
    // ===============================
    await connectDB();

    // ===============================
    // 3️⃣ FETCH COMPANY
    // ===============================
    const company = await Company.findById(companyId).select(
      "_id name plan ownerId status maxManagers maxUsers createdAt",
    );

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    // ===============================
    // 4️⃣ RESPONSE
    // ===============================
    return NextResponse.json({
      _id: company._id,
      name: company.name,
      status: company.status,
      plan: company.plan,
      ownerId: company.ownerId,
      createdAt: company.createdAt,
      maxManagers: company.maxManagers,
      maxUsers: company.maxUsers,
    });
  } catch (error) {
    console.error("/api/company error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
