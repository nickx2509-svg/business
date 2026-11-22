

import mongoose from "mongoose";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import User from "../../../../model/user.model";
import Membership from "../../../../model/membership.model";
import Conversation from "../../../../model/conversation.model";

export async function POST(req: Request) {
  try {
    // 1. Identify the logged-in user
    const session = await auth();

    const userId = session?.user?.id;
    const companyId = session?.user?.companyId;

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

    // 2. Get selected employee
    const body = await req.json().catch(() => null);
    const targetUserId = body?.targetUserId;

    if (
      typeof targetUserId !== "string" ||
      !mongoose.isValidObjectId(targetUserId)
    ) {
      return Response.json(
        { error: "Invalid employee ID" },
        { status: 400 }
      );
    }

    if (userId.toLowerCase() === targetUserId.toLowerCase()) {
      return Response.json(
        { error: "Cannot chat with yourself" },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Both users must be active
    const activeUsers = await User.countDocuments({
      _id: { $in: [userId, targetUserId] },
      status: "ACTIVE",
    });

    // 4. Both must belong to the same company
    const memberships = await Membership.countDocuments({
      companyId,
      userId: { $in: [userId, targetUserId] },
      status: "ACTIVE",
    });

    if (activeUsers !== 2 || memberships !== 2) {
      return Response.json(
        { error: "Company access denied" },
        { status: 403 }
      );
    }

    // 5. Make a unique identifier for both users
    const participantKey = [userId, targetUserId]
      .map((id) => id.toLowerCase())
      .sort()
      .join(":");

    const filter = {
      companyId,
      type: "DIRECT",
      participantKey,
    };

    // 6. Find an existing conversation
    let conversation = await Conversation.findOne(filter);
    let created = false;

    // 7. Create one only if necessary
    if (!conversation) {
      try {
        conversation = await Conversation.create({
          companyId,
          type: "DIRECT",
          participants: [userId, targetUserId],
          participantKey,
          createdByUserId: userId,
        });

        created = true;
      } catch (error) {
        // Handle simultaneous requests creating the same chat
        if ((error as { code?: number }).code !== 11000) {
          throw error;
        }

        conversation = await Conversation.findOne(filter);

        if (!conversation) throw error;
      }
    }

    // 8. Return the actual conversation ID
    return Response.json(
      {
        success: true,
        conversationId: String(conversation._id),
        created,
      },
      { status: created ? 201 : 200 }
    );
  } catch (error) {
    console.error("Conversation API error:", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


export async function GET() {
  try {
    // 1. Get logged-in user
    const session = await auth();

    const userId = session?.user?.id;
    const companyId = session?.user?.companyId;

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

    await connectDB();

    // 2. Verify the account is active
    const activeUser = await User.exists({
      _id: userId,
      status: "ACTIVE",
    });

    // 3. Verify current company membership
    const membership = await Membership.exists({
      userId,
      companyId,
      status: "ACTIVE",
    });

    if (!activeUser || !membership) {
      return Response.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // 4. Find this user's direct conversations
    const conversations = await Conversation.find({
      companyId,
      type: "DIRECT",
      participants: userId,
    })
      .sort({ lastMessageAt: -1, createdAt: -1 })
      .limit(50)
      .lean();

    // 5. Collect the other participants' IDs
    const otherUserIds = conversations
      .map((conversation) =>
        conversation.participants
          .map(String)
          .find((id) => id !== userId.toLowerCase())
      )
      .filter((id): id is string => Boolean(id));

    // 6. Fetch their profile information
    const users = await User.find({
      _id: { $in: otherUserIds },
    })
      .select("_id name image status")
      .lean();

    const userMap = new Map(
      users.map((user) => [
        String(user._id),
        user,
      ])
    );

    // 7. Prepare the frontend response
    const result = conversations.map((conversation) => {
      const otherId = conversation.participants
        .map(String)
        .find((id) => id !== userId.toLowerCase());

      const otherUser = otherId
        ? userMap.get(otherId)
        : null;

      return {
        id: String(conversation._id),
        type: conversation.type,

        user: {
          id: otherId ?? null,
          name: otherUser?.name ?? "Unknown user",
          image: otherUser?.image ?? null,
          status: otherUser?.status ?? "UNAVAILABLE",
        },

        lastMessageAt: conversation.lastMessageAt ?? null,
        createdAt: conversation.createdAt,
      };
    });

    // 8. Return conversations
    return Response.json(
      {
        success: true,
        conversations: result,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch (error) {
    console.error("Get conversations error:", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
