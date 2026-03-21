// app/api/notifications/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";
import TaskEvent from "@/model/taskEvent";
import Task from "@/model/task.model";
import TeamMember from "@/model/TeamMember";
import Team from "@/model/team.model";
void Team;

export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const role = session.user.role;
    const selfId = new mongoose.Types.ObjectId(userId);

    let notifications: any[] = [];

    if (role === "EMPLOYEE") {
      const myTasks = await Task.find({
        assignedToUserId: selfId,
        companyId,
        isArchived: false,
      }).select("_id");

      const myTaskIds = myTasks.map((t) => t._id);

      notifications = await TaskEvent.find({
        taskId: { $in: myTaskIds },
        companyId,
        type: { $in: ["TASK_CREATED", "TASK_VERIFIED", "TASK_REJECTED"] },
        userId: { $ne: selfId }, // ← only show events triggered by OTHER people
      })
        .populate("taskId", "title")
        .populate("userId", "name")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    }

    if (role === "MANAGER") {
      const teamMembers = await TeamMember.find({ companyId }).populate(
        "teamId",
      );

      const myMemberIds = (teamMembers as any[])
        .filter((m) => m.teamId?.managerId?.toString() === userId)
        .map((m) => m.userId);

      const teamTasks = await Task.find({
        assignedToUserId: { $in: myMemberIds },
        companyId,
        isArchived: false,
      }).select("_id");

      const teamTaskIds = teamTasks.map((t) => t._id);

      notifications = await TaskEvent.find({
        taskId: { $in: teamTaskIds },
        companyId,
        type: { $in: ["TASK_PROOF_ADDED", "TASK_STARTED", "TASK_COMMITTED"] },
        userId: { $ne: selfId }, // ← only show events triggered by team members not yourself
      })
        .populate("taskId", "title")
        .populate("userId", "name")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    }

    if (role === "ADMIN") {
      notifications = await TaskEvent.find({
        companyId,
        type: {
          $in: [
            "TASK_CREATED",
            "TASK_VERIFIED",
            "TASK_REJECTED",
            "TASK_PROOF_ADDED",
          ],
        },
        userId: { $ne: selfId }, // ← admin does not see their own actions
      })
        .populate("taskId", "title")
        .populate("userId", "name")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
    }

    const formatted = notifications.map((n: any) => ({
      _id: n._id.toString(),
      type: n.type,
      message: n.message,
      taskTitle: n.taskId?.title ?? "Unknown task",
      userName: n.userId?.name ?? "Someone",
      createdAt: n.createdAt,
      isRead: n.isRead ?? false,
    }));

    const unreadCount = formatted.filter((n) => !n.isRead).length;

    return NextResponse.json({ notifications: formatted, unreadCount });
  } catch (error) {
    console.log("GET /api/notifications ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
