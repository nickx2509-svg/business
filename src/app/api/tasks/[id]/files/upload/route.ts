import { NextResponse } from "next/server";

import connectDB from "../../../../../../lib/db";

import { auth } from "../../../../../../auth";

import Task from "../../../../../../model/task.model";

import TaskFile from "../../../../../../model/taskFile.model";

import { uploadOnCloudinary } from "../../../../../../lib/cloudinary";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const task = await Task.findById(id);

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    if (task.status === "VERIFIED") {
      return NextResponse.json(
        {
          success: false,
          message: "Task already verified. Files cannot be uploaded.",
        },
        {
          status: 403,
        },
      );
    }

    const formData = await req.formData();

    const file = formData.get("file") as Blob;

    if (!file) {
      return NextResponse.json({ message: "File required" }, { status: 400 });
    }

    const url = await uploadOnCloudinary(file);

    const created = await TaskFile.create({
      companyId: session.user.companyId,

      taskId: task._id,

      uploadedByUserId: session.user.id,

      name: "Uploaded File",

      url,

      size: file.size,

      mimeType: file.type,
    });

    return NextResponse.json({
      success: true,
      file: created,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
