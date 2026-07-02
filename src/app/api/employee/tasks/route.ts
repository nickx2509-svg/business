import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Membership from "../../../../model/membership.model";
import Task from "../../../../model/task.model";
import Project from "../../../../model/project.model";

export async function GET(req: NextRequest) {
  console.log("EMPLOYEE TASK API HIT");
  try {
    await connectDB();

    // SESSION
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }
    const role = session.user.role;

    const userId = session.user.id;

    const companyId = session.user.companyId;

    // MEMBERSHIP CHECK
    const membership = await Membership.findOne({
      userId,
      companyId,
      status: "ACTIVE",
    });

    if (!membership) {
      return NextResponse.json(
        { success: false, message: "Membership not found" },
        { status: 403 },
      );
    }

    // QUERY PARAMS
    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status");

    const priority = searchParams.get("priority");

    const search = searchParams.get("search");

    // FILTER
    const filter: any = {
      companyId,
      assignedToUserId: userId,
      isArchived: false,
    };

    if (status && status !== "ALL") {
      filter.status = status;
    }

    if (priority && priority !== "ALL") {
      filter.priority = priority;
    }

    if (search) {
      filter.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }
    console.log("Project Model Loaded:", Project.modelName);
    // TASKS
    const tasks = await Task.find(filter)

      .populate({
        path: "projectId",
        select: "title status priority",
      })

      .populate({
        path: "assignedToUserId",
        select: "name email image",
      })

      .sort({
        createdAt: -1,
      })

      .lean();

    const formattedTasks = tasks.map((task: any) => {
      let progress = 0;

      switch (task.status) {
        case "QUEUED":
          progress = 10;
          break;

        case "COMMITTED":
          progress = 35;
          break;

        case "IN_FOCUS":
          progress = 65;
          break;

        case "PROOF_SUBMITTED":
          progress = 90;
          break;

        case "VERIFIED":
        case "CLOSED":
          progress = 100;
          break;

        default:
          progress = 0;
      }

      return {
        ...task,
        progress,
      };
    });

    return NextResponse.json({
      success: true,
      tasks: formattedTasks,
      role,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch tasks",
      },
      { status: 500 },
    );
  }
}
