"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { DisconnectReason, Room, RoomEvent, Track } from "livekit-client";

export type EndKind = "left" | "ended" | "duplicate" | "removed" | "lost";
export type ChatLine = { id: string; from: string; name: string; text: string; at: number; mine: boolean };

/* identities look like "<userId>~<random>", so one person can be in two tabs */
export const uidOf = (identity: string) => identity.split("~")[0];

const kindOf = (r?: DisconnectReason): EndKind =>
  r === DisconnectReason.ROOM_DELETED ? "ended" : r === DisconnectReason.DUPLICATE_IDENTITY ? "duplicate" : r === DisconnectReason.PARTICIPANT_REMOVED ? "removed" : "lost";

const explain = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e);
  if (/invalid token|401|unauthori/i.test(m)) return "The video server rejected the access token. The LiveKit key and secret on the server do not match. Ask your admin to check them.";
  if (/timeout|timed out/i.test(m)) return "The video server took too long to answer. Check your internet connection.";
  if (/signal|websocket|network/i.test(m)) return "Could not reach the video server. Check your internet connection and the server address.";
  return "Could not connect to the call.";
};

export function useRoom(o: { url: string; token: string; mic: boolean; cam: boolean; me: string; onEnd: (k: EndKind, why?: string) => void }) {
  const [room, setRoom] = useState<Room | null>(null);
  const [state, setState] = useState<"connecting" | "live" | "reconnecting" | "error">("connecting");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [unread, setUnread] = useState(0);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const end = useRef(o.onEnd); end.current = o.onEnd;
  const leaving = useRef(false);
  const retried = useRef(false);

  useEffect(() => {
    /* A new Room for every attempt. In development React mounts twice, and reusing one Room is what closed the meeting early. */
    const r = new Room({ adaptiveStream: true, dynacast: true });
    let alive = true;
    let connectedAt = 0;
    leaving.current = false;
    setState("connecting"); setErrorMsg(null);
    const audios = new Set<HTMLMediaElement>();
    const refresh = () => { if (alive) bump(); };

    r.on(RoomEvent.TrackSubscribed, (t) => {
      if (t.kind === Track.Kind.Audio) { const el = t.attach(); el.style.display = "none"; document.body.appendChild(el); audios.add(el); }
      refresh();
    });
    r.on(RoomEvent.TrackUnsubscribed, (t) => { t.detach().forEach((e) => { e.remove(); audios.delete(e); }); refresh(); });
    [RoomEvent.ParticipantConnected, RoomEvent.ParticipantDisconnected, RoomEvent.TrackMuted, RoomEvent.TrackUnmuted, RoomEvent.ActiveSpeakersChanged, RoomEvent.LocalTrackPublished, RoomEvent.LocalTrackUnpublished, RoomEvent.TrackPublished, RoomEvent.ConnectionQualityChanged]
      .forEach((ev) => r.on(ev as RoomEvent.TrackMuted, refresh));

    r.on(RoomEvent.DataReceived, (payload, p, _k, topic) => {
      if (!alive || topic !== "chat") return;
      try {
        const j = JSON.parse(new TextDecoder().decode(payload));
        if (typeof j.text !== "string" || !j.text.trim()) return;
        setChat((c) => [...c.slice(-199), { id: crypto.randomUUID(), from: uidOf(p?.identity ?? ""), name: p?.name ?? "Someone", text: j.text.slice(0, 1000), at: Date.now(), mine: false }]);
        setUnread((n) => n + 1);
      } catch { /* ignore malformed data */ }
    });
    r.on(RoomEvent.Reconnecting, () => alive && setState("reconnecting"));
    r.on(RoomEvent.Reconnected, () => alive && setState("live"));
    r.on(RoomEvent.Disconnected, (reason) => {
      if (!alive || leaving.current) return;
      const why = reason === undefined ? "UNKNOWN" : DisconnectReason[reason] ?? `CODE_${reason}`;
      console.warn("[meeting] disconnected:", why);
      const early = connectedAt > 0 && Date.now() - connectedAt < 15_000;
      if (early && kindOf(reason) === "lost" && !retried.current) { retried.current = true; setAttempt((a) => a + 1); return; } // one quiet retry
      end.current(kindOf(reason), why);
    });

    setRoom(r);
    r.connect(o.url, o.token).then(async () => {
      if (!alive) return;
      connectedAt = Date.now();
      setState("live");
      await r.localParticipant.setMicrophoneEnabled(o.mic).catch(() => undefined);
      await r.localParticipant.setCameraEnabled(o.cam).catch(() => undefined);
      refresh();
    }).catch((e) => { if (!alive) return; console.warn("[meeting] connect failed:", e); setErrorMsg(explain(e)); setState("error"); });

    return () => { alive = false; r.removeAllListeners(); r.disconnect(); audios.forEach((e) => e.remove()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o.url, o.token, attempt]);

  const leave = useCallback((k: EndKind = "left") => { leaving.current = true; room?.disconnect(); end.current(k); }, [room]);
  const retry = useCallback(() => { retried.current = false; setAttempt((a) => a + 1); }, []);

  const sendChat = useCallback(async (text: string) => {
    const t = text.trim().slice(0, 1000);
    if (!t || !room) return;
    await room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify({ text: t })), { reliable: true, topic: "chat" });
    setChat((c) => [...c.slice(-199), { id: crypto.randomUUID(), from: o.me, name: "You", text: t, at: Date.now(), mine: true }]);
  }, [room, o.me]);

  return { room, state, errorMsg, chat, unread, seen: () => setUnread(0), sendChat, leave, retry };
}