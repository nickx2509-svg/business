import { NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import taskLinkModel from "../../../../../model/taskLink.model";
import { auth } from "../../../../../auth";
import Task from "../../../../../model/task.model";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connectDB();

  const { id } = await params;

  const links = await taskLinkModel
    .find({
      taskId: id,
    })
    .populate("createdByUserId", "name image")
    .sort({
      createdAt: -1,
    });

  return NextResponse.json({
    success: true,
    links,
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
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

    const { id } = await params;

    const body = await req.json();
    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json(
        {
          message: "Task not found",
        },
        {
          status: 404,
        },
      );
    }

    if (task.status === "VERIFIED") {
      return NextResponse.json(
        {
          success: false,
          message: "Task already verified. Links cannot be added.",
        },
        {
          status: 403,
        },
      );
    }

    const created = await taskLinkModel.create({
      companyId: session.user.companyId,

      taskId: id,

      createdByUserId: session.user.id,

      title: body.title,

      url: body.url,

      type: body.type,
    });

    return NextResponse.json({
      success: true,
      link: created,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Failed",
      },
      {
        status: 500,
      },
    );
  }
}
