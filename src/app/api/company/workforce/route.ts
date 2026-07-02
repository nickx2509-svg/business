import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Membership from "../../../../model/membership.model";
import Task from "../../../../model/task.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const memberships = await Membership.find({
      companyId: session.user.companyId,
    })
      .populate("userId", "name email")
      .lean();

    const workforce = await Promise.all(
      memberships.map(async (member: any) => {
        const activeTask = await Task.findOne({
          assignedToUserId: member.userId._id,
          status: "IN_FOCUS",
        }).lean();

        const completedTasks = await Task.countDocuments({
          assignedToUserId: member.userId._id,
          status: "VERIFIED",
        });

        const blockedTasks = await Task.countDocuments({
          assignedToUserId: member.userId._id,
          status: "BLOCKED",
        });

        return {
          _id: member.userId._id,

          name: member.userId.name,

          email: member.userId.email,

          role: member.role,

          active: true,

          performance:
            completedTasks >= 20
              ? "HIGH"
              : completedTasks >= 10
                ? "MEDIUM"
                : "LOW",

          productivityScore:
            completedTasks >= 20 ? 92 : completedTasks >= 10 ? 71 : 48,

          todayFocusHours:
            completedTasks >= 20 ? 7 : completedTasks >= 10 ? 5 : 2,

          tasksCompleted: completedTasks,

          blockedTasks,

          currentTask: activeTask?.title || "No active focus task",

          currentTaskStatus: activeTask?.status || "IDLE",
        };
      }),
    );

    return NextResponse.json({
      workforce,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
