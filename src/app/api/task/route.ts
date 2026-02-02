import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Task from "@/model/task.model";
import Membership from "@/model/membership.model";

export async function GET(req: NextRequest) {
  try {
    // ===============================
    // 1️⃣ AUTH
    // ===============================
    const session = await auth();
    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;

    // ===============================
    // 2️⃣ DB CONNECT
    // ===============================
    await connectDB();

    // ===============================
    // 3️⃣ MEMBERSHIP CHECK
    // ===============================
    const membership = await Membership.findOne({
      userId,
      companyId,
      status: "ACTIVE",
    });

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // ===============================
    // 4️⃣ QUERY PARAMS
    // ===============================
    const { searchParams } = new URL(req.url);
    const mine = searchParams.get("mine"); // ?mine=true

    let filter: any = { companyId };

    // If user wants only his tasks
    if (mine === "true") {
      filter.assigneeId = userId;
    }

    // ===============================
    // 5️⃣ FETCH TASKS
    // ===============================
    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .populate("assigneeId", "name email")
      .populate("createdBy", "name email");

    // ===============================
    // 6️⃣ RESPONSE
    // ===============================
    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
