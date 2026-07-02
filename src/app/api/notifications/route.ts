import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import connectDB from "../../../lib/db";
import Notification from "../../../model/notification.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const notifications = await Notification.find({
      receiverUserId: userId,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("senderUserId", "name")
      .populate("taskId", "title")
      .lean();

    const formatted = notifications.map((n: any) => ({
      _id: n._id.toString(),

      type: n.type,

      title: n.title,

      message: n.message,

      taskTitle: n.taskId?.title || "",

      userName: n.senderUserId?.name || "System",

      createdAt: n.createdAt,

      isRead: n.isRead,
    }));

    const unreadCount = formatted.filter((item) => !item.isRead).length;

    console.log("NOTIFICATIONS:", formatted);

    return NextResponse.json({
      notifications: formatted,
      unreadCount,
    });
  } catch (error) {
    console.error("NOTIFICATION API ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
