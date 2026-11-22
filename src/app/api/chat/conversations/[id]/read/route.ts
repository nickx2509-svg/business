
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";

import User from "@/model/user.model";
import Membership from "@/model/membership.model";
import Conversation from "@/model/conversation.model";
import Message from "@/model/message.model";
import ConversationReadState from "@/model/conversation-read-state.model";

// POST /api/chat/conversations/[id]/read

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Identify logged-in employee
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

    if (!mongoose.isValidObjectId(conversationId)) {
      return Response.json(
        { error: "Invalid conversation ID" },
        { status: 400 }
      );
    }

    // 2. Get the last message the employee viewed
    const body = await req.json().catch(() => null);
    const lastReadMessageId = body?.lastReadMessageId;

    if (
      typeof lastReadMessageId !== "string" ||
      !mongoose.isValidObjectId(lastReadMessageId)
    ) {
      return Response.json(
        { error: "Valid lastReadMessageId required" },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Confirm active user and company membership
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

    // 4. Confirm the employee belongs to this chat
    const conversation = await Conversation.findOne({
      _id: conversationId,
      companyId,
      type: "DIRECT",
      participants: userId,
    }).select("_id");

    if (!conversation) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // 5. Verify the message belongs to this chat
    const message = await Message.findOne({
      _id: lastReadMessageId,
      companyId,
      conversationId,
    }).select("_id createdAt");

    if (!message || !message.createdAt) {
      return Response.json(
        { error: "Message not found" },
        { status: 404 }
      );
    }

    // 6. Build a sortable read position
    const timestamp = message.createdAt
      .getTime()
      .toString()
      .padStart(13, "0");

    const cursor = `${timestamp}:${String(message._id)}`;

    const filter = {
      companyId,
      conversationId,
      userId,
    };

    // 7. Save progress without moving backward
    let state;

    try {
      state = await ConversationReadState.findOneAndUpdate(
        filter,
        { $max: { lastReadCursor: cursor } },
        { upsert: true, new: true }
      );
    } catch (error) {
      // Handle simultaneous first-time read updates
      if ((error as { code?: number }).code !== 11000) {
        throw error;
      }

      state = await ConversationReadState.findOneAndUpdate(
        filter,
        { $max: { lastReadCursor: cursor } },
        { new: true }
      );
    }

    if (!state) {
      throw new Error("Could not save read position");
    }

    // 8. Return saved reading progress
    const readThroughMessageId =
      state.lastReadCursor.split(":")[1] ?? null;

    return Response.json(
      {
        success: true,
        conversationId,
        readThroughMessageId,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Mark chat as read error:", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
