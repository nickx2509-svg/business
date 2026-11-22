"use client";

import { useCallback, useEffect, useState } from "react";
import { ChatConversation } from "../../types/chat";
import { chatApi } from "../../lib/chat/chatApi";


export function useChatConversation(conversationId: string | null) {
  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const refresh = useCallback(() => setReload((value) => value + 1), []);

  useEffect(() => {
    setConversation(null);
    setError(null);
    if (!conversationId) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    chatApi.getConversation(conversationId, controller.signal)
      .then((result) => { if (!controller.signal.aborted) setConversation(result); })
      .catch((error) => { if (!controller.signal.aborted) setError(chatError(error)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [conversationId, reload]);

  return { conversation, loading, error, refresh };
}
