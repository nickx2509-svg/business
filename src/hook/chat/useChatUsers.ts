"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chatApi, chatError } from "@/lib/chat/chatApi";
import type { ChatUser } from "@/types/chat";

export function useChatUsers() {
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const result = await chatApi.getUsers(controller.signal);
      if (!controller.signal.aborted) setUsers(result);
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

  return { users, loading, error, refresh };
}
