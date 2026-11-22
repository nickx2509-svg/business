
import mongoose from 'mongoose'
import { auth } from '../../../../../../auth';
import Conversation from '../../../../../../model/conversation.model';
import Message from '../../../../../../model/message.model';
import connectDB from '../../../../../../lib/db';


export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // ==================================
    // 1. AUTHENTICATION
    // ==================================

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

    // ==================================
    // 2. VALIDATE MESSAGE
    // ==================================

    if (
      !req.headers
        .get("content-type")
        ?.toLowerCase()
        .includes("application/json")
    ) {
      return Response.json(
        { error: "JSON body required" },
        { status: 415 }
      );
    }

    const body = await req.json().catch(() => null);

    if (typeof body?.text !== "string") {
      return Response.json(
        { error: "Message text is required" },
        { status: 400 }
      );
    }

    const text = body.text.trim();

    if (!text || text.length > 3000) {
      return Response.json(
        { error: "Message must contain 1-3000 characters" },
        { status: 400 }
      );
    }

    await connectDB();

    // ==================================
    // 3. VERIFY SENDER
    // ==================================

    const [activeUser, membership] = await Promise.all([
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

    if (!activeUser || !membership) {
      return Response.json(
        { error: "Access denied" },
        { status: 403 }
      );
    }

    // ==================================
    // 4. VERIFY CONVERSATION
    // ==================================

    const conversation = await Conversation.findOne({
      _id: conversationId,
      companyId,
      type: "DIRECT",
      participants: userId,
    });

    if (!conversation) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // Verify the other participant still belongs
    // to this company and has an active account.

    const recipientId = conversation.participants
      .map(String)
      .find((id: string) => id !== userId.toLowerCase());

    if (!recipientId) {
      return Response.json(
        { error: "Invalid conversation participants" },
        { status: 403 }
      );
    }

    const [recipient, recipientMembership] =
      await Promise.all([
        User.exists({
          _id: recipientId,
          status: "ACTIVE",
        }),

        Membership.exists({
          userId: recipientId,
          companyId,
          status: "ACTIVE",
        }),
      ]);

    if (!recipient || !recipientMembership) {
      return Response.json(
        { error: "Recipient is no longer available" },
        { status: 403 }
      );
    }

    // ==================================
    // 5. SAVE MESSAGE
    // ==================================

    const message = await Message.create({
      companyId,
      conversationId,
      senderId: userId,
      text,
    });

    // ==================================
    // 6. UPDATE CONVERSATION
    // ==================================

    try {
      await Conversation.updateOne(
        {
          _id: conversationId,
          companyId,
        },
        {
          $max: {
            lastMessageAt: message.createdAt ?? new Date(),
          },
        }
      );
    } catch (updateError) {
      // Message is already saved.
      // Do not tell the frontend it failed to save.
      console.error(
        "Conversation activity update failed:",
        updateError
      );
    }

    // ==================================
    // 7. RETURN SAVED MESSAGE
    // ==================================

    return Response.json(
      {
        success: true,
        message: {
          id: String(message._id),
          conversationId: String(message.conversationId),
          senderId: String(message.senderId),
          text: message.text,
          createdAt: message.createdAt,
        },
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("Send message error:", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}



// GET /api/chat/conversations/[id]/messages

export async function GET(
  req: Request,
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

    if (!mongoose.isValidObjectId(conversationId)) {
      return Response.json(
        { error: "Invalid conversation ID" },
        { status: 400 }
      );
    }

    await connectDB();

    // 2. Check user and company membership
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

    // 3. Verify access to this direct conversation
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

    // 4. Read pagination parameters
    const url = new URL(req.url);

    const requestedLimit = Number(
      url.searchParams.get("limit") ?? 30
    );

    const limit = Number.isFinite(requestedLimit)
      ? Math.max(1, Math.min(50, Math.floor(requestedLimit)))
      : 30;

    const before = url.searchParams.get("before");

    const filter: Record<string, unknown> = {
      companyId,
      conversationId,
    };

    // 5. Load messages older than the cursor
    if (before) {
      if (!mongoose.isValidObjectId(before)) {
        return Response.json(
          { error: "Invalid message cursor" },
          { status: 400 }
        );
      }

      const cursor = await Message.findOne({
        _id: before,
        companyId,
        conversationId,
      }).select("createdAt");

      if (!cursor) {
        return Response.json(
          { error: "Message cursor not found" },
          { status: 400 }
        );
      }

      filter.$or = [
        { createdAt: { $lt: cursor.createdAt } },
        {
          createdAt: cursor.createdAt,
          _id: { $lt: cursor._id },
        },
      ];
    }

    // 6. Fetch messages from MongoDB
    const results = await Message.find(filter)
      .select("_id senderId text createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1)
      .lean();

    const hasMore = results.length > limit;
    const page = results.slice(0, limit);

    const nextCursor = hasMore
      ? String(page[page.length - 1]._id)
      : null;

    // Show messages from oldest to newest
    const messages = page.reverse().map((msg) => ({
      id: String(msg._id),
      senderId: String(msg.senderId),
      text: msg.text,
      createdAt: msg.createdAt,
    }));

    // 7. Return messages
    return Response.json(
      {
        success: true,
        messages,
        nextCursor,
        hasMore,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Get messages error:", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
