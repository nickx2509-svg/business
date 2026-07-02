import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Task from "../../../../model/task.model";

export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session || session.user.role !== "EMPLOYEE") {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 401 });
    }
    const companyId = session.user.companyId;
    const userId = session.user.id;

    const now = new Date();

    const assignedTasks = await Task.countDocuments({
      companyId,
      assignedToUserId: userId,

      status: {
        $nin: ["VERIFIED", "REJECTED", "CLOSED"],
      },

      isArchived: false,
    });

    const overdueTasks = await Task.countDocuments({
      companyId,
      assignedToUserId: userId,

      deadline: {
        $lt: now,
      },

      status: {
        $nin: ["VERIFIED", "REJECTED", "CLOSED"],
      },

      isArchived: false,
    });
    const startOfWeek = new Date();

    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    startOfWeek.setHours(0, 0, 0, 0);

    const completedThisWeek = await Task.countDocuments({
      companyId,
      assignedToUserId: userId,

      status: "VERIFIED",

      updatedAt: {
        $gte: startOfWeek,
      },

      isArchived: false,
    });

    const focusTasks = await Task.find({
      companyId,
      assignedToUserId: userId,

      isArchived: false,
    }).select("actualMinutes");

    const totalMinutes = focusTasks.reduce(
      (sum, task) => sum + (task.actualMinutes || 0),
      0,
    );

    const focusHours = Math.floor(totalMinutes / 60);

    return NextResponse.json({
      assignedTasks,
      completedThisWeek,
      overdueTasks,
      focusHours,
    });
  } catch (error) {
    console.log("EMPLOYEE STATS API GOT AN ERRRO:", error);
    return NextResponse.json(
      { error: "EMPLOYEE STATS API ERROR" },
      { status: 500 },
    );
  }
};
