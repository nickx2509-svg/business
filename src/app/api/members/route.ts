import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Membership from "@/model/membership.model";
import User from "@/model/user.model";

export async function GET() {
  await connectDB();
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const employees = await Membership.find({
    companyId: session.user.companyId,
    role: "EMPLOYEE",
  }).populate("userId", "name email");

  return NextResponse.json(employees);
}
