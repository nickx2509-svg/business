import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import connectDB from "../../db";
import Membership from "../../../model/membership.model";


export async function requireEmployee() {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) } as const;
  }

  if (session.user.role !== "EMPLOYEE") {
    return {
      error: NextResponse.json({ error: "Forbidden — employee only" }, { status: 403 }),
    } as const;
  }

  if (!session.user.companyId) {
    return {
      error: NextResponse.json(
        { error: "No active company membership on this account" },
        { status: 403 },
      ),
    } as const;
  }

  await connectDB();
  const membership = await Membership.findOne({
    userId: session.user.id,
    companyId: session.user.companyId,
    status: "ACTIVE",
  }).lean();

  if (!membership?.departmentId) {
    return {
      error: NextResponse.json(
        { error: "You are not assigned to a department yet" },
        { status: 404 },
      ),
    } as const;
  }

  return {
    user: {
      id: session.user.id,
      companyId: session.user.companyId,
      role: session.user.role,
      departmentId: String(membership.departmentId),
    },
  } as const;
}