import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";

import Project from "../../../../model/project.model";

export async function GET(req: Request) {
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

    const { searchParams } = new URL(req.url);

    const query = searchParams.get("query") || "";

    const projects = await Project.find({
      companyId: new mongoose.Types.ObjectId(companyId),

      approvalStatus: "APPROVED",

      isArchived: false,

      title: {
        $regex: query,
        $options: "i",
      },
    })
      .select("_id title priority status")
      .limit(8)
      .lean();

    return NextResponse.json(
      {
        projects,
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
