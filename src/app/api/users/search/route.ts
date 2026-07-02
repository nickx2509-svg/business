import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";

import Membership from "../../../../model/membership.model";
import User from "../../../../model/user.model";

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

    const memberships = await Membership.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    }).select("userId role");

    const userIds = memberships.map((m: any) => m.userId);

    const users = await User.find({
      _id: {
        $in: userIds,
      },

      name: {
        $regex: query,
        $options: "i",
      },
    })
      .select("_id name image")
      .limit(8)
      .lean();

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
