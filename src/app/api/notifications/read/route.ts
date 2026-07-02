import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Notification from "../../../../model/notification.model";
import mongoose from "mongoose";

export async function PATCH() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const receiverId = new mongoose.Types.ObjectId(userId);

    const notificationsForUser = await Notification.find({
      receiverUserId: userId,
    });

    console.log("USER NOTIFICATIONS:", notificationsForUser);
    const result = await Notification.updateMany(
      {
        receiverUserId: userId,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
        },
      },
    );

    console.log("UPDATED:", result);
    console.log("SESSION USER:", userId);

    const allNotifications = await Notification.find({});
    console.log("ALL NOTIFICATIONS:", allNotifications);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("PATCH ERROR:", error);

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
