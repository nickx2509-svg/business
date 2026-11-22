"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chatApi, chatError } from "../../lib/chat/chatApi";
import { useChatSocket } from "./useChatSocket";
import { ChatConversation } from "../../types/chat";

export function useChatConversations() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const { socket } = useChatSocket();

  const refresh = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const result = await chatApi.getConversations(controller.signal);
      if (!controller.signal.aborted) setConversations(result);
    } catch (error) {
      if (!controller.signal.aborted) setError(chatError(error));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    return () => controllerRef.current?.abort();
  }, [refresh]);

  // Future server event. Manual refresh still works before this is implemented.
  useEffect(() => {
    if (!socket) return;
    const onUpdate = () => { void refresh(); };
    socket.on("conversation:updated", onUpdate);
    return () => { socket.off("conversation:updated", onUpdate); };
  }, [socket, refresh]);

  return { conversations, loading, error, refresh };
}
