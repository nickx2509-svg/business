import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    await connectDB();
    const session = await auth();
    const role = session?.user.role;
    const companyId = session?.user.companyId;
    if (!session || !session.user.companyId) {
      return NextResponse.json(
        { error: "unAuthorised Request" },
        { status: 400 },
      );
    }
  } catch (error) {}
};
