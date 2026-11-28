"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { get } from "../../lib/api/api-client";

export type RtStatus = "connecting" | "live" | "down";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handler = (payload: any) => void;

let socket: Socket | null = null;
let users = 0;
let current: RtStatus = "connecting";
let everConnected = false;
let stopTimer: ReturnType<typeof setTimeout> | undefined;
const handlers = new Map<string, Set<Handler>>();
const watchers = new Set<(s: RtStatus) => void>();
const reconnects = new Set<() => void>();

const setStatus = (s: RtStatus) => { current = s; watchers.forEach((w) => w(s)); };

function start() {
  const base = process.env.NEXT_PUBLIC_REALTIME_URL;
  if (!base) { console.warn("[realtime] NEXT_PUBLIC_REALTIME_URL is missing. Falling back to refreshing."); setStatus("down"); return; }
  const s = io(base, {
    transports: ["websocket", "polling"], reconnection: true, reconnectionDelay: 1000, reconnectionDelayMax: 8000,
    auth: (cb) => { get<{ ticket: string }>("/api/realtime/ticket").then((r) => cb({ ticket: r.ticket })).catch(() => cb({ ticket: "" })); }, // new ticket every attempt
  });
  s.on("connect", () => { setStatus("live"); if (everConnected) reconnects.forEach((r) => r()); everConnected = true; });
  s.on("disconnect", () => setStatus("down"));
  s.on("connect_error", (e) => { setStatus("down"); console.warn("[realtime] cannot connect:", e.message, "- check the server is running and both secrets match"); });
  s.onAny((event: string, payload: unknown) => handlers.get(event)?.forEach((h) => { try { h(payload); } catch (e) { console.error("[realtime] handler failed", event, e); } }));
  socket = s;
}

function stop() { socket?.removeAllListeners(); socket?.disconnect(); socket = null; everConnected = false; setStatus("connecting"); }

/* Handlers always see the latest props and state, because the real function is read from a ref at call time */
export function useRealtime(map: Record<string, Handler>, onReconnect?: () => void): RtStatus {
  const mapRef = useRef(map); mapRef.current = map;
  const recRef = useRef(onReconnect); recRef.current = onReconnect;
  const [st, setSt] = useState<RtStatus>(current);
  const keys = Object.keys(map).sort().join("|");

  useEffect(() => {
    clearTimeout(stopTimer);
    const mine = keys.split("|").filter(Boolean).map((k): [string, Handler] => [k, (p) => mapRef.current[k]?.(p)]);
    mine.forEach(([k, h]) => { if (!handlers.has(k)) handlers.set(k, new Set()); handlers.get(k)!.add(h); });
    const w = (s: RtStatus) => setSt(s);
    const r = () => recRef.current?.();
    watchers.add(w); reconnects.add(r);
    users++;
    if (!socket) start();
    setSt(current);
    return () => {
      mine.forEach(([k, h]) => handlers.get(k)?.delete(h));
      watchers.delete(w); reconnects.delete(r);
      users--;
      if (users <= 0) stopTimer = setTimeout(() => { if (users <= 0) stop(); }, 1500); // survives React's dev double-mount
    };
  }, [keys]);

  return st;
}