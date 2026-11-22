"use client";

import { useCallback, useState } from "react";
import { chatApi, chatError } from "@/lib/chat/chatApi";

export function useChatRead() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const markAsRead = useCallback(async (conversationId: string, lastReadMessageId: string) => {
    setSaving(true);
    setError(null);
    try {
      return await chatApi.markRead(conversationId, lastReadMessageId);
    } catch (error) {
      setError(chatError(error));
      throw error;
    } finally {
      setSaving(false);
    }
  }, []);

  return { markAsRead, saving, error };
}
