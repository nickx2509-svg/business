import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Membership from "../../../../model/membership.model";

// ==============================================================
// GET /api/departments/heads
// Returns users eligible to be set as a department head
// (Admins + Managers of the current company).
//
// Returns a plain array (not wrapped) to match useDepartments():
//   const res = await axios.get("/api/departments/heads");
//   setHeads(res.data);
// ==============================================================

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN" && session.user.role !== "MANAGER") {
      return NextResponse.json(
        { error: "You don't have permission to view this" },
        { status: 403 },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 400 });
    }

    const memberships = await Membership.find({
      companyId,
      role: { $in: ["ADMIN", "MANAGER"] },
      status: "ACTIVE",
    })
      .populate("userId", "name email image status")
      .select("userId role jobTitle")
      .lean();

    const heads = memberships
      .filter((m: any) => m.userId && m.userId.status !== "DISABLED")
      .map((m: any) => ({
        id: String(m.userId._id),
        name: m.userId.name,
        email: m.userId.email,
        avatar: m.userId.image || "",
        role: m.role,
        designation: m.jobTitle || "",
      }));

    return NextResponse.json(heads, { status: 200 });
  } catch (error) {
    console.error("GET /api/departments/heads failed:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}