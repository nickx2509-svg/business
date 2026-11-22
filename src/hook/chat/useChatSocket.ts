"use client";

import { useContext } from "react";
import { ChatSocketContext } from "@/components/chat/ChatSocketProvider";

export function useChatSocket() {
  const context = useContext(ChatSocketContext);
  if (!context) {
    throw new Error("useChatSocket must be used inside ChatSocketProvider");
  }
  return context;
}
