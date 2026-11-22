"use client";

import { useCallback, useState } from "react";
import { ChatConversation } from "../../types/chat";
import { chatApi,chatError } from "../../lib/chat/chatApi";
export function useOpenConversation() {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openConversation = useCallback(async (targetUserId: string) => {
    if (!targetUserId) throw new Error("Select an employee");
    setOpening(true);
    setError(null);
    try {
      const result = await chatApi.openDirectConversation(targetUserId);
      return result.conversationId;
    } catch (error) {
      setError(chatError(error));
      throw error;
    } finally {
      setOpening(false);
    }
  }, []);

  return { openConversation, opening, error };
}
