"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chatApi, chatError } from "@/lib/chat/chatApi";
import type { ChatMessage } from "@/types/chat";
import { useChatSocket } from "./useChatSocket";

function mergeMessages(existing: ChatMessage[], incoming: ChatMessage[]) {
  const unique = new Map(existing.map((m) => [m.id, m]));
  for (const message of incoming) unique.set(message.id, message);
  return [...unique.values()].sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)
  );
}

export function useChatMessages(conversationId: string | null) {
  const { socket, connected, joinConversation, leaveConversation } = useChatSocket();
  const activeId = useRef(conversationId);
  activeId.current = conversationId;
  const sendingRef = useRef(false);
  const olderRef = useRef(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [reload, setReload] = useState(0);

  const refresh = useCallback(() => setReload((n) => n + 1), []);

  // Reset only when selecting ANOTHER conversation, not on ordinary refetch.
  useEffect(() => {
    setMessages([]);
    setCursor(null);
    setHasMore(false);
    setError(null);
  }, [conversationId]);

  // Load newest page from MongoDB; merge with live events to prevent duplicates.
  useEffect(() => {
    if (!conversationId) { setLoading(false); return; }
    const id = conversationId;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void chatApi.getMessages(id, { limit: 30, signal: controller.signal })
      .then((page) => {
        if (controller.signal.aborted || activeId.current !== id) return;
        setMessages((prev) => mergeMessages(
          prev.filter((m) => m.conversationId === id), page.messages
        ));
        setCursor(page.nextCursor);
        setHasMore(page.hasMore);
      })
      .catch((err) => {
        if (!controller.signal.aborted && activeId.current === id) setError(chatError(err));
      })
      .finally(() => {
        if (!controller.signal.aborted && activeId.current === id) setLoading(false);
      });
    return () => controller.abort();
  }, [conversationId, reload]);

  // Subscribe once per selected chat; event is emitted by the real backend only.
  useEffect(() => {
    if (!socket || !conversationId) return;
    const id = conversationId;
    const onNew = (message: ChatMessage) => {
      if (message?.conversationId !== id || !message.id) return;
      setMessages((prev) => mergeMessages(
        prev.filter((m) => m.conversationId === id), [message]
      ));
    };
    socket.on("message:new", onNew);
    return () => { socket.off("message:new", onNew); };
  }, [socket, conversationId]);

  // Join on connection/reconnection, then refetch missed messages.
  useEffect(() => {
    if (!connected || !conversationId) return;
    const id = conversationId;
    let cancelled = false;
    void joinConversation(id)
      .then(() => { if (!cancelled && activeId.current === id) refresh(); })
      .catch((err) => {
        if (!cancelled && activeId.current === id) setError(chatError(err));
      });
    return () => {
      cancelled = true;
      leaveConversation(id);
    };
  }, [conversationId, connected, joinConversation, leaveConversation, refresh]);

  const loadOlder = useCallback(async () => {
    if (!conversationId || !cursor || !hasMore || olderRef.current) return;
    const id = conversationId;
    olderRef.current = true;
    setLoadingOlder(true);
    try {
      const page = await chatApi.getMessages(id, { before: cursor, limit: 30 });
      if (activeId.current !== id) return;
      setMessages((prev) => mergeMessages(prev.filter((m) => m.conversationId === id), page.messages));
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      if (activeId.current === id) setError(chatError(err));
    } finally {
      olderRef.current = false;
      setLoadingOlder(false);
    }
  }, [conversationId, cursor, hasMore]);

  const sendMessage = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!conversationId) throw new Error("Select a conversation first");
    if (!text || text.length > 3000) throw new Error("Message must be 1–3000 characters");
    if (sendingRef.current) throw new Error("A message is already sending");

    const id = conversationId;
    sendingRef.current = true;
    setSending(true);
    setError(null);
    try {
      // HTTP saves in MongoDB. Socket.IO only delivers the saved event.
      const saved = await chatApi.sendMessage(id, text);
      if (activeId.current === id) {
        setMessages((prev) => mergeMessages(
          prev.filter((m) => m.conversationId === id), [saved]
        ));
      }
      return saved;
    } catch (err) {
      if (activeId.current === id) setError(chatError(err));
      throw err;
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }, [conversationId]);

  return {
    messages: messages.filter((m) => m.conversationId === conversationId),
    loading, error, sending, sendMessage,
    hasMore, loadingOlder, loadOlder, refresh,
  };
}
