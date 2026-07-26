import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import User from "../../../../../../model/user.model";
import Membership from "../../../../../../model/membership.model";
import Task from "../../../../../../model/task.model";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;

    const userId = params.id;

    // USER
    const user = await User.findById(userId).lean();

    // MEMBERSHIP
    const membership = await Membership.findOne({
      userId,
      companyId: session.user.companyId,
    }).lean();

    // CURRENT FOCUS TASK
    const currentTask = await Task.findOne({
      assignedToUserId: userId,
      companyId: session.user.companyId,
      status: "IN_FOCUS",
    }).lean();

    // VERIFIED TASKS
    const completedTasks = await Task.countDocuments({
      assignedToUserId: userId,
      companyId: session.user.companyId,
      status: "VERIFIED",
    });

    // BLOCKED TASKS
    const blockedTasks = await Task.countDocuments({
      assignedToUserId: userId,
      companyId: session.user.companyId,
      status: "BLOCKED",
    });

    return NextResponse.json({
      user: {
        _id: user?._id,
        name: user?.name,
        email: user?.email,
        role: membership?.role,
      },

      stats: {
        completedTasks,
        blockedTasks,
      },

      currentTask: currentTask || null,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
