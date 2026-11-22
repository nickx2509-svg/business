import Membership from "../../../../../model/membership.model";
import User from "../../../../../model/user.model";
import { auth } from "../../../../../auth";
import connectDB from "../../../../../lib/db";
import Conversation from "../../../../../model/conversation.model";
import mongoose from "mongoose";



// GET /api/chat/conversations/[id]

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Get logged-in user
    const session = await auth();

    const userId = session?.user?.id;
    const companyId = session?.user?.companyId;
    const { id: conversationId } = await params;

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

    // 2. Validate conversation ID
    if (!mongoose.isValidObjectId(conversationId)) {
      return Response.json(
        { error: "Invalid conversation ID" },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Verify current user and company access
    const [user, membership] = await Promise.all([
      User.exists({
        _id: userId,
        status: "ACTIVE",
      }),

      Membership.exists({
        userId,
        companyId,
        status: "ACTIVE",
      }),
    ]);

    if (!user || !membership) {
      return Response.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // 4. Find an authorized DIRECT conversation
    const conversation = await Conversation.findOne({
      _id: conversationId,
      companyId,
      type: "DIRECT",
      participants: userId,
    }).select(
      "_id type participants createdAt lastMessageAt"
    );

    if (!conversation) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // 5. Identify the other participant
    const otherUserId = conversation.participants
      .map(String)
      .find((id: string) => id !== userId.toLowerCase());

    if (!otherUserId) {
      return Response.json(
        { error: "Invalid conversation" },
        { status: 500 }
      );
    }

    // 6. Get the other participant's information
    const [otherUser, otherMembership] = await Promise.all([
      User.findOne({
        _id: otherUserId,
        status: "ACTIVE",
      }).select("name image"),

      Membership.exists({
        userId: otherUserId,
        companyId,
        status: "ACTIVE",
      }),
    ]);

    const available = Boolean(otherUser && otherMembership);

    // 7. Return conversation details
    return Response.json(
      {
        success: true,
        conversation: {
          id: String(conversation._id),
          type: conversation.type,

          user: {
            id: otherUserId,
            name: available
              ? otherUser!.name
              : "Unavailable member",
            image: available
              ? otherUser!.image ?? null
              : null,
            status: available
              ? "ACTIVE"
              : "UNAVAILABLE",
          },

          lastMessageAt: conversation.lastMessageAt,
          createdAt: conversation.createdAt,
        },
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch (error) {
    console.error("Get conversation error:", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
