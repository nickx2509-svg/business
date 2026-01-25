import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Company from "@/model/company.model";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: "UnAuthorised" }, { status: 400 });
    }
    const companyId = session?.user?.companyId;
    await connectDB();
    const company = await Company.findById(companyId).select(
      "_id name plan ownerId status maxManager maxUser createdAt",
    );
    if (!company) {
      return NextResponse.json(
        { error: "Company is not found" },
        { status: 400 },
      );
    }
    return NextResponse.json({
      _id: company._id,
      name: company.name,
      status: company.status,
      plan: company.plan,
      ownerId: company.ownerId,
      createdAt: company.createdAt,
      maxManager: company.maxManager,
      maxUser: company.maxUser,
    });
  } catch (error) {
    console.log("/api/company error", error);
    return NextResponse.json(
      { error: "Internal server Error" },
      { status: 500 },
    );
  }
};
