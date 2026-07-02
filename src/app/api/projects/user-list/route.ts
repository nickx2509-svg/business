import { NextResponse } from "next/server";

import mongoose from "mongoose";

import { auth } from "../../../../auth";

import connectDB from "../../../../lib/db";

import Membership from "../../../../model/membership.model";

import User from "../../../../model/user.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    // =====================================
    // AUTH
    // =====================================

    if (!session?.user?.companyId) {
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

    // =====================================
    // GET MEMBERSHIPS
    // =====================================

    const memberships = await Membership.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    })
      .populate("userId", "name email image")
      .sort({
        createdAt: -1,
      });

    // =====================================
    // FORMAT USERS
    // =====================================

    const users = memberships.map((membership: any) => ({
      _id: membership.userId?._id,

      name: membership.userId?.name || "Unknown User",

      email: membership.userId?.email || "",

      avatar: membership.userId?.image || "",

      role: membership.role,

      isActive: membership.isActive,
    }));

    // =====================================
    // SUCCESS
    // =====================================

    return NextResponse.json(
      {
        users,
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
