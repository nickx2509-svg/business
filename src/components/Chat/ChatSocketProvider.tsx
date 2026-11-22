"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { chatApi, chatError } from "@/lib/chat/chatApi";
import type { JoinResult } from "@/types/chat";

export type ChatSocketContextValue = {
  socket: Socket | null;
  connected: boolean;
  error: string | null;
  reconnect: () => void;
  joinConversation: (id: string) => Promise<void>;
  leaveConversation: (id: string) => void;
};

export const ChatSocketContext = createContext<ChatSocketContextValue | null>(null);

/** Mount once in an authenticated area. One provider = one browser-tab socket. */
export function ChatSocketProvider({ children }: { children: ReactNode }) {
  const instance = useRef<Socket | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const client = io(
      process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4001",
      {
        transports: ["websocket"],
        autoConnect: false,
        // Called at every initial connection/reconnection: short-lived fresh ticket.
        auth: async (provideCredentials) => {
          try {
            const ticket = await chatApi.getRealtimeTicket();
            provideCredentials({ ticket });
          } catch (err) {
            if (mounted) setError(chatError(err));
            provideCredentials({ ticket: "" });
          }
        },
      }
    );

    instance.current = client;
    setSocket(client);

    client.on("connect", () => {
      if (mounted) { setConnected(true); setError(null); }
    });
    client.on("disconnect", () => {
      if (mounted) setConnected(false);
    });
    client.on("connect_error", (err) => {
      if (mounted) { setConnected(false); setError(err.message); }
    });
    client.connect();

    return () => {
      mounted = false;
      client.disconnect();
      client.removeAllListeners();
      instance.current = null;
    };
  }, []);

  const reconnect = useCallback(() => {
    if (instance.current && !instance.current.connected) {
      instance.current.connect();
    }
  }, []);

  const joinConversation = useCallback(async (id: string) => {
    const client = instance.current;
    if (!client?.connected) throw new Error("Realtime disconnected");
    const result = (await client.timeout(8000)
      .emitWithAck("conversation:join", id)) as JoinResult;
    if (!result?.success) throw new Error(result?.error ?? "Conversation access denied");
  }, []);

  const leaveConversation = useCallback((id: string) => {
    const client = instance.current;
    if (client?.connected) client.emit("conversation:leave", id);
  }, []);

  return (
    <ChatSocketContext.Provider value={{
      socket, connected, error, reconnect, joinConversation, leaveConversation,
    }}>
      {children}
    </ChatSocketContext.Provider>
  );
}
