
import conversationModel from "../../model/conversation.model";
import conversationMemberModel from "../../model/conversationMember.model";
import messageModel from "../../model/message.model";
import notificationModel from "../../model/notification.model";

import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";

import {
  names,
  sid,
  valid,
  type ConvDoc,
  type Id,
  type Me,
} from "../messenger/core";

import { publish } from "../realtime/publish";

// ============================================================
// TYPES
// ============================================================

type N = {
  _id: Id;
  title: string;
  body?: string;
  link?: string;
  actorId?: Id | null;
  readAt?: Date | null;
  archivedAt?: Date | null;
  createdAt: Date;
};

type LastMessage = {
  _id: Id;
  conversationId: Id;
  senderId: Id;
  seq: number;
  requireAck?: boolean;
  ackedBy?: Id[];
};

type ConversationMembership = {
  conversationId: Id;
  lastReadSeq: number;
  inboxDismissedSeq?: number;
};

// ============================================================
// GET INBOX
// ============================================================

export async function getInbox(
  me: Me,
  archived: boolean
) {
  await connectDB();

  const userId = sid(me.userId);

  // ----------------------------------------------------------
  // 1. Fetch notifications
  // ----------------------------------------------------------

  const [alerts, unreadAlerts] = await Promise.all([
    notificationModel
      .find({
        companyId: me.companyId,
        userId: me.userId,
        archivedAt: archived ? { $ne: null } : null,
      })
      .sort({ createdAt: -1 })
      .limit(60)
      .lean<N[]>(),

    notificationModel.countDocuments({
      companyId: me.companyId,
      userId: me.userId,
      archivedAt: null,
      readAt: null,
    }),
  ]);

  // ----------------------------------------------------------
  // 2. Fetch conversation memberships
  // ----------------------------------------------------------

  const mine = await conversationMemberModel
    .find({
      companyId: me.companyId,
      userId: me.userId,
    })
    .select(
      "conversationId lastReadSeq inboxDismissedSeq"
    )
    .lean<ConversationMembership[]>();

  const read = new Map(
    mine.map((m) => [
      sid(m.conversationId),
      m.lastReadSeq ?? 0,
    ])
  );

  const dismissed = new Map(
    mine.map((m) => [
      sid(m.conversationId),
      m.inboxDismissedSeq ?? 0,
    ])
  );

  // ----------------------------------------------------------
  // 3. Fetch conversations
  //
  // FIX: This declaration was missing in your previous code.
  // ----------------------------------------------------------

  const convs = mine.length
    ? await conversationModel
        .find({
          _id: {
            $in: mine.map((m) => m.conversationId),
          },
          companyId: me.companyId,
          status: { $ne: "ARCHIVED" },
        })
        .select(
          "kind name msgSeq lastAt lastText publicId createdAt"
        )
        .lean<ConvDoc[]>()
    : [];

  // ----------------------------------------------------------
  // 4. Fetch latest non-deleted messages
  // ----------------------------------------------------------

  const latestMessages = convs.length
    ? await messageModel.aggregate<LastMessage>([
        {
          $match: {
            conversationId: {
              $in: convs.map((c) => c._id),
            },
            deletedAt: null,
          },
        },
        {
          $sort: {
            conversationId: 1,
            seq: -1,
          },
        },
        {
          $group: {
            _id: "$conversationId",
            message: {
              $first: "$$ROOT",
            },
          },
        },
        {
          $replaceRoot: {
            newRoot: "$message",
          },
        },
        {
          $project: {
            _id: 1,
            conversationId: 1,
            senderId: 1,
            seq: 1,
            requireAck: 1,
            ackedBy: 1,
          },
        },
      ])
    : [];

  const last = new Map(
    latestMessages.map((message) => [
      sid(message.conversationId),
      message,
    ])
  );

  // ----------------------------------------------------------
  // 5. Broadcast acknowledgment
  // ----------------------------------------------------------

  const needsAck = (c: ConvDoc) => {
    const message = last.get(sid(c._id));

    if (!message) return false;

    return (
      !!message.requireAck &&
      sid(message.senderId) !== userId &&
      !message.ackedBy?.some(
        (id) => sid(id) === userId
      )
    );
  };

  // ----------------------------------------------------------
  // 6. Filter incoming conversations
  //
  // Hide empty conversations.
  // Hide conversations whose latest message is your own.
  // Hide dismissed conversations until a new message arrives.
  // ----------------------------------------------------------

  const incoming = convs.filter((c) => {
    const conversationId = sid(c._id);

    const message = last.get(conversationId);

    if (!message) return false;

    // Never display your own outgoing messages.

    if (sid(message.senderId) === userId) {
      return false;
    }

    // Broadcasts are not dismissible.

    if (c.kind === "BROADCAST") {
      return true;
    }

    const dismissedSeq =
      dismissed.get(conversationId) ?? 0;

    // Hide dismissed conversations.

    if (message.seq <= dismissedSeq) {
      return false;
    }

    return true;
  });

  // ----------------------------------------------------------
  // 7. Calculate unread conversations
  // ----------------------------------------------------------

  const isConversationUnread = (c: ConvDoc) => {
    const conversationId = sid(c._id);

    const message = last.get(conversationId);

    const lastReadSeq =
      read.get(conversationId) ?? 0;

    return (
      (message?.seq ?? 0) > lastReadSeq ||
      (c.kind === "BROADCAST" && needsAck(c))
    );
  };

  const unreadChatsCount = incoming.filter(
    isConversationUnread
  ).length;

  // Archived view contains archived notifications only.

  const show = archived ? [] : incoming;

  // ----------------------------------------------------------
  // 8. Find direct message participants
  // ----------------------------------------------------------

  const dmIds = show
    .filter((c) => c.kind === "DM")
    .map((c) => c._id);

  const peers = dmIds.length
    ? await conversationMemberModel
        .find({
          companyId: me.companyId,
          conversationId: {
            $in: dmIds,
          },
          userId: {
            $ne: me.userId,
          },
        })
        .select("conversationId userId")
        .lean<
          {
            conversationId: Id;
            userId: Id;
          }[]
        >()
    : [];

  const actorIds = alerts
    .map((a) => a.actorId)
    .filter(Boolean) as Id[];

  const nm = await names([
    ...peers.map((p) => p.userId),
    ...actorIds,
  ]);

  const peerOf = new Map(
    peers.map((p) => [
      sid(p.conversationId),
      sid(p.userId),
    ])
  );

  // ----------------------------------------------------------
  // 9. Build chat and broadcast inbox items
  // ----------------------------------------------------------

  const chats = show.map((c) => {
    const conversationId = sid(c._id);

    const broadcast = c.kind === "BROADCAST";

    const message = last.get(conversationId);

    const acknowledgmentRequired =
      broadcast && needsAck(c);

    const title =
      c.kind === "DM"
        ? nm.get(
            peerOf.get(conversationId) ?? ""
          ) ?? "Direct message"
        : c.name ||
          (broadcast ? "Broadcast" : "Group");

    return {
      id: `c:${conversationId}`,

      refId: conversationId,

      convId: conversationId,

      msgId: message
        ? sid(message._id)
        : null,

      seq: message?.seq ?? 0,

      kind: broadcast
        ? ("broadcast" as const)
        : ("chat" as const),

      source: "conversation" as const,

      title,

      sub: broadcast
        ? "Broadcast"
        : c.kind === "GROUP"
          ? "Group"
          : "",

      body: c.lastText ?? "",

      at: new Date(
        c.lastAt ??
          c.createdAt ??
          Date.now()
      ).toISOString(),

      unread: isConversationUnread(c),

      path: c.publicId
        ? `/messenger/${c.publicId}`
        : "/messenger",

      needsAck: acknowledgmentRequired,

      archived: false,
    };
  });

  // ----------------------------------------------------------
  // 10. Build notification inbox items
  // ----------------------------------------------------------

  const notes = alerts.map((a) => ({
    id: `n:${sid(a._id)}`,

    refId: sid(a._id),

    convId: null,

    msgId: null,

    seq: null,

    kind: "alert" as const,

    source: "notification" as const,

    title: a.title,

    sub: a.actorId
      ? nm.get(sid(a.actorId)) ?? ""
      : "",

    body: a.body ?? "",

    at: new Date(a.createdAt).toISOString(),

    unread: !a.readAt,

    path: a.link ?? "",

    needsAck: false,

    archived: !!a.archivedAt,
  }));

  // ----------------------------------------------------------
  // 11. Final response
  // ----------------------------------------------------------

  return {
    items: [...chats, ...notes].sort(
      (a, b) =>
        +new Date(b.at) - +new Date(a.at)
    ),

    unread: unreadAlerts + unreadChatsCount,
  };
}

// ============================================================
// UPDATE NOTIFICATION
// ============================================================

export async function updateNotification(
  me: Me,
  id: string,
  action: unknown
) {
  await connectDB();

  if (!valid(id)) {
    throw new AuthError(
      400,
      "VALIDATION_ERROR",
      "Invalid notification ID."
    );
  }

  let set: Record<string, Date | null>;

  switch (action) {
    case "read":
      set = {
        readAt: new Date(),
      };
      break;

    case "unread":
      set = {
        readAt: null,
      };
      break;

    case "archive":
      set = {
        archivedAt: new Date(),
        readAt: new Date(),
      };
      break;

    case "restore":
      set = {
        archivedAt: null,
      };
      break;

    default:
      throw new AuthError(
        400,
        "VALIDATION_ERROR",
        "Invalid notification action."
      );
  }

  const result = await notificationModel.updateOne(
    {
      _id: id,
      companyId: me.companyId,
      userId: me.userId,
    },
    {
      $set: set,
    }
  );

  if (!result.matchedCount) {
    throw new AuthError(
      404,
      "NOT_FOUND",
      "Notification not found."
    );
  }

  await publish(
    [me.userId],
    "notification:update",
    {}
  );

  return {
    updated: true,
  };
}

// ============================================================
// MARK ALL AS READ
// ============================================================

export async function markAllRead(me: Me) {
  await connectDB();

  // Mark all active notifications as read.

  await notificationModel.updateMany(
    {
      companyId: me.companyId,
      userId: me.userId,
      readAt: null,
      archivedAt: null,
    },
    {
      $set: {
        readAt: new Date(),
      },
    }
  );

  // Get conversation IDs belonging to the current user.

  const mine = await conversationMemberModel
    .find({
      companyId: me.companyId,
      userId: me.userId,
    })
    .distinct("conversationId");

  // FIX:
  // distinct() already returns conversation IDs.
  // Do not use mine.map(m => m.conversationId).

  const convs = mine.length
    ? await conversationModel
        .find({
          _id: {
            $in: mine,
          },
          companyId: me.companyId,
          status: {
            $ne: "ARCHIVED",
          },
        })
        .select("msgSeq")
        .lean<
          {
            _id: Id;
            msgSeq: number;
          }[]
        >()
    : [];

  // Update read sequences for the current user only.

  if (convs.length) {
    await conversationMemberModel.bulkWrite(
      convs.map((c) => ({
        updateOne: {
          filter: {
            companyId: me.companyId,
            conversationId: c._id,
            userId: me.userId,
          },

          update: {
            $max: {
              lastReadSeq: c.msgSeq ?? 0,
            },
          },
        },
      }))
    );
  }

  await publish(
    [me.userId],
    "inbox:update",
    {}
  );

  return {
    done: true,
  };
}

// ============================================================
// DISMISS CONVERSATION FROM INBOX
//
// Does not delete messages.
// Does not delete the conversation.
// Does not affect other users.
// ============================================================

export async function dismissConversation(
  me: Me,
  conversationId: string,
  seq: unknown
) {
  await connectDB();

  // Validate the request.

  if (
    !valid(conversationId) ||
    typeof seq !== "number" ||
    !Number.isSafeInteger(seq) ||
    seq <= 0
  ) {
    throw new AuthError(
      400,
      "VALIDATION_ERROR",
      "Invalid inbox dismissal."
    );
  }

  // Only direct messages and group chats can be dismissed.

  const conversation = await conversationModel
    .findOne({
      _id: conversationId,
      companyId: me.companyId,
      kind: {
        $in: ["DM", "GROUP"],
      },
      status: {
        $ne: "ARCHIVED",
      },
    })
    .select("msgSeq")
    .lean<{
      msgSeq: number;
    }>();

  if (!conversation) {
    throw new AuthError(
      404,
      "NOT_FOUND",
      "Conversation not found."
    );
  }

  // Prevent invalid future message sequences.

  if (seq > (conversation.msgSeq ?? 0)) {
    throw new AuthError(
      400,
      "VALIDATION_ERROR",
      "Invalid message sequence."
    );
  }

  // Scope dismissal to the current user.

  const filter = {
    companyId: me.companyId,
    conversationId,
    userId: me.userId,
  };

  // Store the dismissed sequence.
  // Return the previous state for Undo.

  const previous = await conversationMemberModel
    .findOneAndUpdate(
      filter,
      {
        $max: {
          inboxDismissedSeq: seq,
        },
      },
      {
        new: false,
      }
    )
    .select("inboxDismissedSeq")
    .lean<{
      inboxDismissedSeq?: number;
    }>();

  if (!previous) {
    throw new AuthError(
      404,
      "NOT_FOUND",
      "Conversation membership not found."
    );
  }

  const previousSeq =
    previous.inboxDismissedSeq ?? 0;

  await publish(
    [me.userId],
    "inbox:update",
    {}
  );

  return {
    dismissed: true,

    previousSeq,

    dismissedSeq: Math.max(
      previousSeq,
      seq
    ),
  };
}

// ============================================================
// UNDO INBOX DISMISSAL
// ============================================================

export async function undoDismissConversation(
  me: Me,
  conversationId: string,
  dismissedSeq: unknown,
  previousSeq: unknown
) {
  await connectDB();

  // Validate restore request.

  if (
    !valid(conversationId) ||
    typeof dismissedSeq !== "number" ||
    typeof previousSeq !== "number" ||
    !Number.isSafeInteger(dismissedSeq) ||
    !Number.isSafeInteger(previousSeq) ||
    dismissedSeq <= 0 ||
    previousSeq < 0 ||
    previousSeq > dismissedSeq
  ) {
    throw new AuthError(
      400,
      "VALIDATION_ERROR",
      "Invalid restore request."
    );
  }

  // Restore the previous dismissal sequence.
  // Prevent overwriting a newer dismissal sequence.

  const result =
    await conversationMemberModel.updateOne(
      {
        companyId: me.companyId,
        conversationId,
        userId: me.userId,
        inboxDismissedSeq: dismissedSeq,
      },
      {
        $set: {
          inboxDismissedSeq: previousSeq,
        },
      }
    );

  if (!result.matchedCount) {
    throw new AuthError(
      409,
      "CONFLICT",
      "Inbox state has changed. Refresh and try again."
    );
  }

  await publish(
    [me.userId],
    "inbox:update",
    {}
  );

  return {
    restored: true,
  };
}
