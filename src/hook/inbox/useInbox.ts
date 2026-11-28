
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  get,
  patch,
  post,
  toFailure,
} from "../../lib/api/api-client";

import { useRealtime } from "../messenger/useRealtime";

// ============================================================
// TYPES
// ============================================================

export type InboxItem = {
  id: string;
  kind: "chat" | "alert" | "broadcast";
  source: "notification" | "conversation" | "ack";

  refId: string;
  convId: string | null;
  msgId: string | null;
  seq: number | null;

  title: string;
  sub: string;
  body: string;
  at: string;

  unread: boolean;
  path: string;
  needsAck: boolean;
  archived: boolean;
};

export type DismissReceipt = {
  dismissed: boolean;
  previousSeq: number;
  dismissedSeq: number;
};

type InboxResponse = {
  items: InboxItem[];
  unread: number;
};

// ============================================================
// HELPERS
// ============================================================

function requireId(
  id: string | null | undefined,
  label: string
): string {
  if (
    !id ||
    id === "undefined" ||
    id === "null"
  ) {
    throw new Error(`${label} is missing.`);
  }

  return id;
}

function isDismissReceipt(
  value: unknown
): value is DismissReceipt {
  if (!value || typeof value !== "object") {
    return false;
  }

  const receipt = value as Partial<DismissReceipt>;

  return (
    receipt.dismissed === true &&
    typeof receipt.previousSeq === "number" &&
    typeof receipt.dismissedSeq === "number" &&
    Number.isSafeInteger(receipt.previousSeq) &&
    Number.isSafeInteger(receipt.dismissedSeq) &&
    receipt.previousSeq >= 0 &&
    receipt.dismissedSeq > 0 &&
    receipt.previousSeq <= receipt.dismissedSeq
  );
}

// ============================================================
// INBOX HOOK
// ============================================================

export function useInbox() {
  const [items, setItems] = useState<InboxItem[]>([]);

  const [unread, setUnread] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(
    null
  );

  const [archived, setArchived] = useState(false);

  const archivedRef = useRef(false);

  archivedRef.current = archived;

  const requestRef = useRef(0);

  const timer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  // ----------------------------------------------------------
  // LOAD INBOX
  // ----------------------------------------------------------

  const load = useCallback(async () => {
    const requestId = ++requestRef.current;

    const viewingArchived = archivedRef.current;

    try {
      const response = await get<InboxResponse>(
        `/api/inbox?archived=${viewingArchived ? 1 : 0}`
      );

      // Ignore stale responses.

      if (
        requestId !== requestRef.current ||
        viewingArchived !== archivedRef.current
      ) {
        return;
      }

      setItems(response.items ?? []);

      setUnread(response.unread ?? 0);

      setError(null);
    } catch (e) {
      if (
        requestId !== requestRef.current ||
        viewingArchived !== archivedRef.current
      ) {
        return;
      }

      setError(toFailure(e).message);
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // ----------------------------------------------------------
  // LOAD ON ARCHIVE CHANGE
  // ----------------------------------------------------------

  useEffect(() => {
    setLoading(true);

    void load();
  }, [archived, load]);

  // ----------------------------------------------------------
  // DEBOUNCED REALTIME REFRESH
  // ----------------------------------------------------------

  const soon = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
    }

    timer.current = setTimeout(() => {
      timer.current = null;

      void load();
    }, 300);
  }, [load]);

  // ----------------------------------------------------------
  // REALTIME EVENTS
  // ----------------------------------------------------------

  const status = useRealtime(
    {
      "notification:new": soon as never,

      "notification:update": soon as never,

      "message:new": soon as never,

      "message:update": soon as never,

      "conversation:read": soon as never,

      "conversation:new": soon as never,

      "conversation:update": soon as never,

      "conversation:removed": soon as never,

      "inbox:update": soon as never,
    },
    load
  );

  // ----------------------------------------------------------
  // REFRESH WHEN TAB BECOMES VISIBLE
  // ----------------------------------------------------------

  useEffect(() => {
    const vis = () => {
      if (document.visibilityState === "visible") {
        void load();
      }
    };

    document.addEventListener(
      "visibilitychange",
      vis
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        vis
      );
    };
  }, [load]);

  // ----------------------------------------------------------
  // CLEANUP
  // ----------------------------------------------------------

  useEffect(() => {
    return () => {
      requestRef.current++;

      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
    };
  }, []);

  // ----------------------------------------------------------
  // LOCAL STATE HELPERS
  // ----------------------------------------------------------

  const drop = (id: string) => {
    setItems((list) =>
      list.filter((item) => item.id !== id)
    );
  };

  const mark = (id: string, value: boolean) => {
    setItems((list) =>
      list.map((item) =>
        item.id === id
          ? { ...item, unread: value }
          : item
      )
    );
  };

  const decrementUnread = (item: InboxItem) => {
    if (!item.unread || item.archived) return;

    setUnread((count) =>
      Math.max(0, count - 1)
    );
  };

  // ----------------------------------------------------------
  // ERROR RECOVERY
  // ----------------------------------------------------------

  const settle = async (
    fn: () => Promise<unknown>
  ) => {
    try {
      await fn();
    } catch (e) {
      await load();

      throw e;
    }
  };

  // ==========================================================
  // RETURN STATE AND ACTIONS
  // ==========================================================

  return {
    items,
    unread,
    loading,
    error,
    archived,
    setArchived,
    reload: load,
    status,

    // --------------------------------------------------------
    // MARK READ
    // --------------------------------------------------------

    markRead: async (item: InboxItem) => {
      if (!item.unread || item.needsAck) return;

      const id = requireId(
        item.source === "notification"
          ? item.refId
          : item.convId ?? item.refId,
        "Inbox item ID"
      );

      mark(item.id, false);

      decrementUnread(item);

      await settle(() =>
        item.source === "notification"
          ? patch(
              `/api/inbox/notifications/${id}`,
              {
                action: "read",
              }
            )
          : post(
              `/api/messenger/conversations/${id}/read`,
              {}
            )
      );

      await load();
    },

    // --------------------------------------------------------
    // MARK UNREAD
    // --------------------------------------------------------

    markUnread: async (item: InboxItem) => {
      if (
        item.source !== "notification" ||
        item.unread
      ) {
        return;
      }

      const id = requireId(
        item.refId,
        "Notification ID"
      );

      mark(item.id, true);

      if (!item.archived) {
        setUnread((count) => count + 1);
      }

      await settle(() =>
        patch(
          `/api/inbox/notifications/${id}`,
          {
            action: "unread",
          }
        )
      );

      await load();
    },

    // --------------------------------------------------------
    // ARCHIVE NOTIFICATION
    // --------------------------------------------------------

    archive: async (item: InboxItem) => {
      if (item.source !== "notification") return;

      const id = requireId(
        item.refId,
        "Notification ID"
      );

      drop(item.id);

      decrementUnread(item);

      await settle(() =>
        patch(
          `/api/inbox/notifications/${id}`,
          {
            action: "archive",
          }
        )
      );

      await load();
    },

    // --------------------------------------------------------
    // RESTORE NOTIFICATION
    // --------------------------------------------------------

    restore: async (item: InboxItem) => {
      if (item.source !== "notification") return;

      const id = requireId(
        item.refId,
        "Notification ID"
      );

      await settle(() =>
        patch(
          `/api/inbox/notifications/${id}`,
          {
            action: "restore",
          }
        )
      );

      await load();
    },

    // --------------------------------------------------------
    // MARK ALL READ
    // --------------------------------------------------------

    markAll: async () => {
      setItems((list) =>
        list.map((item) =>
          item.needsAck
            ? item
            : {
                ...item,
                unread: false,
              }
        )
      );

      await settle(() =>
        post("/api/inbox/read-all", {})
      );

      await load();
    },

    // --------------------------------------------------------
    // REPLY TO CONVERSATION
    // --------------------------------------------------------

    reply: async (
      item: InboxItem,
      text: string
    ) => {
      const message = text.trim();

      if (!message) {
        throw new Error(
          "Please enter a message."
        );
      }

      if (
        item.source !== "conversation" ||
        item.kind !== "chat"
      ) {
        throw new Error(
          "This item cannot be replied to."
        );
      }

      if (message.length > 1000) {
        throw new Error(
          "Reply cannot exceed 1000 characters."
        );
      }

      const conversationId = requireId(
        item.convId ?? item.refId,
        "Conversation ID"
      );

      await post(
        `/api/messenger/conversations/${conversationId}/messages`,
        {
          text: message,
          clientId: crypto.randomUUID(),
        }
      );

      drop(item.id);

      decrementUnread(item);

      await load();
    },

    // --------------------------------------------------------
    // ACKNOWLEDGE BROADCAST
    // --------------------------------------------------------

    acknowledge: async (item: InboxItem) => {
      if (!item.needsAck) return;

      const messageId = requireId(
        item.msgId,
        "Broadcast message ID"
      );

      await settle(() =>
        post(
          `/api/messenger/messages/${messageId}/ack`,
          {}
        )
      );

      setItems((list) =>
        list.map((current) =>
          current.id === item.id
            ? {
                ...current,
                needsAck: false,
              }
            : current
        )
      );

      await load();
    },

    // ========================================================
    // DISMISS CHAT FROM INBOX
    //
    // Removes the chat from the current user's Inbox only.
    // Does not delete the conversation or its messages.
    // ========================================================

    dismiss: async (
      item: InboxItem
    ): Promise<DismissReceipt> => {
      if (
        item.kind !== "chat" ||
        item.source !== "conversation" ||
        item.needsAck ||
        item.archived
      ) {
        throw new Error(
          "This item cannot be dismissed."
        );
      }

      const conversationId = requireId(
        item.convId ?? item.refId,
        "Conversation ID"
      );

      const seq = item.seq;

      if (
        typeof seq !== "number" ||
        !Number.isSafeInteger(seq) ||
        seq <= 0
      ) {
        throw new Error(
          "Message sequence is missing or invalid."
        );
      }

      try {
        const receipt = await patch<DismissReceipt>(
          `/api/inbox/conversations/${conversationId}`,
          {
            action: "dismiss",
            seq,
          }
        );

        // Debug API response.

        console.log(
          "[ARGUS Inbox] Dismiss response:",
          receipt
        );

        // Validate response before accessing its properties.

        if (!isDismissReceipt(receipt)) {
          throw new Error(
            "Invalid dismissal response from server."
          );
        }

        // Remove only the dismissed message sequence.
        // Keep any newer incoming message.

        setItems((list) =>
          list.filter(
            (current) =>
              current.id !== item.id ||
              (current.seq ?? 0) >
                receipt.dismissedSeq
          )
        );

        // Synchronize unread count and Inbox state.

        await load();

        return receipt;
      } catch (e) {
        console.error(
          "[ARGUS Inbox] Dismiss failed:",
          e
        );

        await load();

        throw e;
      }
    },

    // ========================================================
    // UNDO DISMISSAL
    // ========================================================

    undoDismiss: async (
      item: InboxItem,
      receipt: DismissReceipt
    ) => {
      const conversationId = requireId(
        item.convId ?? item.refId,
        "Conversation ID"
      );

      if (!isDismissReceipt(receipt)) {
        throw new Error(
          "Invalid dismissal receipt."
        );
      }

      try {
        await patch(
          `/api/inbox/conversations/${conversationId}`,
          {
            action: "restore",

            dismissedSeq:
              receipt.dismissedSeq,

            previousSeq:
              receipt.previousSeq,
          }
        );

        await load();
      } catch (e) {
        console.error(
          "[ARGUS Inbox] Undo dismissal failed:",
          e
        );

        await load();

        throw e;
      }
    },
  };
}
