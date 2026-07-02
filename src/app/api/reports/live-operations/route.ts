import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import TaskEvent from "../../../../model/taskEvent";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const companyId = session.user.companyId;

    const searchParams = req.nextUrl.searchParams;

    const filter = searchParams.get("filter") || "All";

    // =========================
    // FILTER MAPPING
    // =========================

    let allowedTypes: string[] = [];

    switch (filter) {
      case "People":
        allowedTypes = [
          "TASK_ASSIGNED",
          "TASK_STARTED",
          "TASK_COMPLETED",
          "TASK_VERIFIED",
        ];
        break;

      case "Projects":
        allowedTypes = ["TASK_CREATED", "TASK_COMPLETED", "TASK_ARCHIVED"];
        break;

      case "Blocked":
        allowedTypes = [
          "TASK_BLOCKED",
          "AI_RISK_FLAGGED",
          "TASK_LATE_TRIGGERED",
          "TASK_REJECTED",
        ];
        break;

      case "Teams":
        allowedTypes = [
          "TASK_ASSIGNED",
          "TASK_COMMITTED",
          "AI_SUMMARY_GENERATED",
        ];
        break;

      default:
        allowedTypes = [];
    }

    // =========================
    // QUERY
    // =========================

    const query: any = {
      companyId,
    };

    if (allowedTypes.length > 0) {
      query.type = {
        $in: allowedTypes,
      };
    }

    // =========================
    // EVENTS
    // =========================

    const events = await TaskEvent.find(query)
      .populate("userId", "name image")
      .populate("taskId", "title")
      .sort({
        createdAt: -1,
      })
      .limit(50)
      .lean();

    // =========================
    // UI FORMAT
    // =========================

    const formattedEvents = events.map((event: any) => {
      return {
        _id: event._id,

        type: filter === "All" ? event.type : filter,

        title:
          event.message ||
          `${event.userId?.name || "User"} performed ${event.type}`,

        subtitle: event.taskId?.title || "Task activity updated.",

        createdAt: event.createdAt,

        user: {
          name: event.userId?.name || "Unknown",
          image: event.userId?.image || "",
        },

        eventType: event.type,
      };
    });

    return NextResponse.json(
      {
        events: formattedEvents,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
