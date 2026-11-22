import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db"
import mongoose from 'mongoose';
import User from "../../../../model/user.model";
import Membership from "../../../../model/membership.model";
export const GET = async () => {
    try{
        await connectDB();
        const session = await auth();
        const userId = session.user.id;
        const companyId = session.user.companyId;

         if (
      !userId ||
      !companyId ||
      !mongoose.isValidObjectId(userId) ||
      !mongoose.isValidObjectId(companyId)
    ) {
      return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    const me = await User.exists({
        _id:userId,
    })
    const myMembership = await Membership.exists({
        status:"ACTIVE",
        userId,
        companyId
    })
     if (!me || !myMembership) {
      return Response.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }
  const memberships = await Membership.find({
      companyId,
      status: "ACTIVE",
    })
      .select("userId role")
      .limit(100)
      .lean();

    const memberIds = memberships.map(
      (member) => member.userId
    );

    // Step 4: Get their names
    const users = await User.find({
      _id: {
        $in: memberIds,
        $ne: userId,
      },
      status: "ACTIVE",
    })
      .select("name image")
      .sort({ name: 1 })
      .lean();

    const roleMap = new Map(
      memberships.map((member) => [
        String(member.userId),
        member.role,
      ])
    );

    // Step 5: Return safe profile information
    return Response.json(
      {
        users: users.map((user) => ({
          id: String(user._id),
          name: user.name,
          image: user.image ?? null,
          role: roleMap.get(String(user._id)),
        })),
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  }
     catch (error) {
    console.error("Chat users API:", error);

    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}