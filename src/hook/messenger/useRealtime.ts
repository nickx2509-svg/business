"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { post } from "../../lib/api/api-client";

export type LiveStatus = "connecting" | "live" | "offline";

let socket: Socket | null = null;
let refs = 0;
let status: LiveStatus = "connecting";
let seen = false;
const eventSubs = new Set<(e: string, d: unknown) => void>();
const reconnectSubs = new Set<() => void>();
const statusSubs = new Set<(s: LiveStatus) => void>();
const setStatus = (s: LiveStatus) => { status = s; statusSubs.forEach((f) => f(s)); };

function openSocket() {
  if (socket) return;
  const url = process.env.NEXT_PUBLIC_REALTIME_URL;
  if (!url) return setStatus("offline");
  socket = io(url, {
    transports: ["websocket"],
    reconnectionDelayMax: 8000,
    // a fresh 60-second ticket on every (re)connect
    auth: (cb) => { post<{ ticket: string }>("/api/realtime/ticket").then((r) => cb({ ticket: r.ticket })).catch(() => cb({})); },
  });
  socket.on("connect", () => { setStatus("live"); if (seen) reconnectSubs.forEach((f) => f()); seen = true; });
  socket.on("disconnect", () => setStatus("offline"));
  socket.on("connect_error", () => setStatus("offline"));
  socket.onAny((e, d) => eventSubs.forEach((f) => f(e, d)));
}
function closeSocket() {
  socket?.removeAllListeners();
  socket?.disconnect();
  socket = null; seen = false; status = "connecting";
}

/* Every component shares one connection. Handlers may change each render. */
export function useRealtime(handlers: Record<string, (data: never) => void>, onReconnect: () => void) {
  const [live, setLive] = useState<LiveStatus>(status);
  const h = useRef(handlers);
  const r = useRef(onReconnect);
  h.current = handlers;
  r.current = onReconnect;

  useEffect(() => {
    refs += 1;
    openSocket();
    const ev = (e: string, d: unknown) => (h.current[e] as ((x: unknown) => void) | undefined)?.(d);
    const re = () => r.current();
    eventSubs.add(ev); reconnectSubs.add(re); statusSubs.add(setLive);
    setLive(status);
    return () => {
      eventSubs.delete(ev); reconnectSubs.delete(re); statusSubs.delete(setLive);
      refs -= 1;
      if (refs === 0) closeSocket();
    };
  }, []);

  return live;
}