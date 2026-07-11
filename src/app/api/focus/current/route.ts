import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Task from "../../../../model/task.model";
import Project from "../../../../model/project.model";
void Project;
export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session.user?.id) {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 404 });
    }
    const companyId = session.user.companyId;
    const role = session.user.role;

    if (role === "EMPLOYEE") {
      const task = await Task.findOne({
        companyId,
        assignedToUserId: session.user.id,
        status: "IN_FOCUS",
        isArchived: false,
      })
        .populate("projectId", "title")
        .lean();

      if (!task) {
        return NextResponse.json({
          task: null,
        });
      }

      if (!task.projectId) {
        return NextResponse.json({
          task: null,
        });
      }

      return NextResponse.json({
        task: {
          id: task._id,
          title: task.title,
          project: task.projectId.title,
          priority: task.priority,
          status: task.status,
          startedAt: task.startedAt,
          deadline: task.deadline,
        },
      });
    }

    if (role === "MANAGER") {
      const task = await Task.findOne({
        companyId,
        assignedToUserId: session.user.id,
        status: "IN_FOCUS",
        isArchived: false,
      })
        .populate("projectId", "title")
        .lean();

      if (!task) {
        return NextResponse.json({
          task: null,
        });
      }

      if (!task.projectId) {
        return NextResponse.json({
          task: null,
        });
      }

      return NextResponse.json({
        task: {
          id: task._id,
          title: task.title,
          project: (task.projectId as any).title,
          priority: task.priority,
          status: task.status,
          startedAt: task.startedAt,
          deadline: task.deadline,
        },
      });
    }
    if (role === "ADMIN") {
      const task = await Task.findOne({
        companyId,
        assignedToUserId: session.user.id,
        status: "IN_FOCUS",
        isArchived: false,
      })
        .populate("projectId", "title")
        .lean();

      if (!task) {
        return NextResponse.json({ task: null });
      }

      return NextResponse.json({
        task: {
          id: task._id.toString(),
          title: task.title,
          project: task.projectId
            ? (task.projectId as any).title
            : "Personal Task",
          priority: task.priority,
          status: task.status,
          startedAt: task.startedAt?.toISOString() ?? "",
          deadline: task.deadline?.toISOString() ?? "",
          proofSubmitted: task.status === "PROOF_SUBMITTED",
        },
      });
    }
  } catch (error) {
    console.log("CURRENT FOCUS API ERRROR:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to load tasks",
      },
      {
        status: 500,
      },
    );
  }
};
