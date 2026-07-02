import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import { auth } from "../../../../../auth";

import ProjectMember from "../../../../../model/projectMember.model";

import User from "../../../../../model/user.model";

export async function POST(
  req: NextRequest,

  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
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

    const userId = session.user.id;

    const companyId = session.user.companyId;

    const { projectId } = await params;

    const body = await req.json();

    const { memberId } = body;

    // ==========================
    // VALIDATE USER
    // ==========================

    const user = await User.findOne({
      _id: new mongoose.Types.ObjectId(memberId),
    });

    if (!user) {
      return NextResponse.json(
        {
          message: "User not found",
        },
        {
          status: 404,
        },
      );
    }

    // ==========================
    // ALREADY EXISTS
    // ==========================

    const existing = await ProjectMember.findOne({
      projectId: new mongoose.Types.ObjectId(projectId),

      userId: new mongoose.Types.ObjectId(memberId),
    });

    if (existing) {
      return NextResponse.json(
        {
          message: "Member already exists",
        },
        {
          status: 400,
        },
      );
    }

    // ==========================
    // CREATE
    // ==========================

    await ProjectMember.create({
      projectId,

      userId: memberId,

      assignedByUserId: userId,
    });

    return NextResponse.json(
      {
        message: "Member added successfully",
      },
      {
        status: 201,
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

export async function DELETE(
  req: NextRequest,

  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();

    await auth();

    const { projectId } = await params;

    const body = await req.json();

    const { memberId } = body;

    await ProjectMember.deleteOne({
      projectId: new mongoose.Types.ObjectId(projectId),

      userId: new mongoose.Types.ObjectId(memberId),
    });
    return NextResponse.json(
      {
        message: "Member removed successfully",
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
