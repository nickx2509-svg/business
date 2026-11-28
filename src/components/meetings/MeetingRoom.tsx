"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Track, type Participant } from "livekit-client";
import { BadgeCheck, Link2, MessageSquare, Mic, MicOff, MonitorOff, MonitorUp, NotebookPen, PhoneOff, Users, Video, VideoOff, X } from "lucide-react";
import SlidingTabs from "../ui/SlidingTabs";
import { BLUE, DockBtn, MUTED, Tile, Vid } from "./roomUi";
import { ChatPanel, NotesPanel, PeoplePanel, WorkPanel } from "./roomPanels";
import { useRoom, uidOf, type EndKind } from "../../hook/meetings/useRoom";
import { meetingApi, type Detail } from "../../hook/meetings/useMeetings";
import { useRealtime } from "../../hook/messenger/useRealtime";
import { toFailure } from "../../lib/api/api-client";
import { mmss } from "./meetingUi";

type Props = { url: string; token: string; detail: Detail; meId: string; startMic: boolean; startCam: boolean; shareLink: string; refresh: () => void; onExit: (k: EndKind, why?: string) => void };
type PanelId = "people" | "chat" | "work" | "notes";

export default function MeetingRoom({ url, token, detail, meId, startMic, startCam, shareLink, refresh, onExit }: Props) {
  const r = useRoom({ url, token, mic: startMic, cam: startCam, me: meId, onEnd: onExit });
  const [panel, setPanel] = useState<PanelId | null>(detail.task ? "work" : null);
  const [seconds, setSeconds] = useState(0);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [notes, setNotes] = useState(detail.notes);
  const [toast, setToast] = useState<string | null>(null);
  const [idle, setIdle] = useState(false);
  const leaveRef = useRef<HTMLDivElement>(null);

  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2800); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (panel === "chat") r.seen(); }, [panel, r.chat.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = (e: MouseEvent) => { if (leaveOpen && !leaveRef.current?.contains(e.target as Node)) setLeaveOpen(false); }; document.addEventListener("mousedown", f); return () => document.removeEventListener("mousedown", f); }, [leaveOpen]);

  /* the header and dock fade after 4 seconds of stillness, and never while a menu or panel is open */
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const wake = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), 4000); };
    wake();
    ["mousemove", "mousedown", "keydown", "touchstart"].forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
    return () => { clearTimeout(t); ["mousemove", "mousedown", "keydown", "touchstart"].forEach((ev) => window.removeEventListener(ev, wake)); };
  }, []);
  const hide = idle && !panel && !leaveOpen && r.state === "live";

  useRealtime({
    "meeting:notes": ((p: { id: string; notes: string }) => { if (p.id === detail.id && !detail.isHost) setNotes(p.notes); }) as never,
    "meeting:update": ((p: { id: string }) => { if (p.id === detail.id) refresh(); }) as never,
  }, refresh);

  const room = r.room;
  const lp = room?.localParticipant;
  const everyone: Participant[] = room ? [room.localParticipant, ...Array.from(room.remoteParticipants.values())] : [];
  const self = everyone.find((p) => p.isLocal);
  const others = everyone.filter((p) => !p.isLocal);
  const sharer = everyone.find((p) => { const s = p.getTrackPublication(Track.Source.ScreenShare); return !!s?.track && !s.isMuted; });
  const mic = lp?.isMicrophoneEnabled ?? false, cam = lp?.isCameraEnabled ?? false, share = lp?.isScreenShareEnabled ?? false;
  const open = useCallback((id: PanelId) => setPanel((c) => (c === id ? null : id)), []);

  const toggle = useCallback(async (fn: () => Promise<unknown>) => { try { await fn(); } catch (e) { setToast(e instanceof Error && /permission|denied|notallowed/i.test(e.message) ? "Allow access in your browser first." : "That did not work."); } }, []);
  const copy = async () => { try { await navigator.clipboard.writeText(shareLink); setToast("Meeting link copied"); } catch { setToast("Could not copy the link"); } };
  const endAll = async () => { try { await meetingApi.end(detail.id); r.leave("ended"); } catch (e) { setToast(toFailure(e).message); } };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === "m" && lp) toggle(() => lp.setMicrophoneEnabled(!lp.isMicrophoneEnabled));
      else if (key === "v" && lp) toggle(() => lp.setCameraEnabled(!lp.isCameraEnabled));
      else if (key === "c") open("chat");
      else if (key === "p") open("people");
      else if (key === "escape") { setPanel(null); setLeaveOpen(false); }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [lp, toggle, open]);

  const people = detail.members.map((m) => {
    const p = everyone.find((x) => uidOf(x.identity) === m.id);
    const mp = p?.getTrackPublication(Track.Source.Microphone);
    return { id: m.id, name: m.name, isHost: m.isHost, here: !!p, joined: m.joined, muted: !mp || mp.isMuted };
  });
  const tabs: { id: PanelId; label: string; count?: number }[] = [
    { id: "people", label: "People", count: everyone.length }, { id: "chat", label: "Chat", count: panel === "chat" ? undefined : r.unread || undefined },
    ...(detail.task ? [{ id: "work" as const, label: "Work" }] : []), { id: "notes", label: "Notes" },
  ];

  let stage: React.ReactNode;
  if (r.state === "error") {
    stage = (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-[22px] font-semibold">Could not connect to the call</p>
        <p className={`max-w-md text-[15px] leading-6 ${MUTED}`}>{r.errorMsg ?? "Check your internet connection and try again."}</p>
        <div className="flex gap-2"><button type="button" onClick={r.retry} className="btn-solid">Try again</button><button type="button" onClick={() => r.leave("lost")} className="btn-quiet">Back</button></div>
      </div>
    );
  } else if (!room || r.state === "connecting") {
    stage = <div className="flex h-full flex-col items-center justify-center gap-4" role="status"><span className="flex gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="h-2 w-2 animate-pulse rounded-full" style={{ background: BLUE, animationDelay: `${i * 160}ms` }} />)}</span><p className={`text-[15px] ${MUTED}`}>Joining the call…</p></div>;
  } else if (sharer) {
    stage = (
      <div className="flex h-full flex-col gap-3">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-black" style={{ boxShadow: "0 0 0 1px rgba(255,255,255,.06)" }}>
          <Vid track={sharer.getTrackPublication(Track.Source.ScreenShare)?.track} fit="contain" />
          <span className="absolute left-3 top-3 rounded-lg bg-black/60 px-3 py-1.5 text-[13px] font-medium backdrop-blur-sm">{sharer.isLocal ? "You are sharing your screen" : `${sharer.name} is sharing`}</span>
        </div>
        <div className="flex h-[104px] shrink-0 gap-3 overflow-x-auto">{everyone.map((p) => <Tile key={p.identity} p={p} small />)}</div>
      </div>
    );
  } else if (everyone.length === 1 && self) {
    stage = (
      <div className="relative mx-auto flex h-full max-w-[1000px] items-center"><div className="aspect-video max-h-full w-full"><Tile p={self} /></div>
        <p className="absolute inset-x-0 bottom-3 text-center text-[14px] text-[#EDEDED]">Waiting for others. <button type="button" onClick={copy} className="underline underline-offset-4">Copy the invite link</button></p></div>
    );
  } else if (everyone.length === 2 && self && others[0]) {
    stage = <div className="relative mx-auto h-full max-w-[1400px]"><Tile p={others[0]} /><div className="absolute bottom-4 right-4 z-10 h-[118px] w-[196px] shadow-[0_14px_34px_-12px_rgba(0,0,0,.85)] sm:h-[132px] sm:w-[224px]"><Tile p={self} pip /></div></div>;
  } else {
    const cols = everyone.length <= 4 ? 2 : everyone.length <= 9 ? 3 : 4;
    stage = <div className="grid h-full gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: "minmax(0, 1fr)" }}>{everyone.map((p) => <Tile key={p.identity} p={p} />)}</div>;
  }

  const live = r.state === "live";
  return (
    <div className="fixed inset-0 z-[65] overflow-hidden bg-[#141414] text-[#EDEDED]">
      <header className={`absolute inset-x-0 top-0 z-30 flex h-14 items-center gap-4 bg-gradient-to-b from-[#141414] to-transparent px-5 transition-opacity duration-300 ${hide ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <span className="flex w-32 items-center gap-2 text-[13px] font-medium" style={{ color: live ? BLUE : "#8C887B" }}><i className="h-2 w-2 rounded-full" style={{ background: live ? BLUE : "#5A5D61" }} />{live ? "Live" : r.state === "reconnecting" ? "Reconnecting…" : r.state === "error" ? "Not connected" : "Connecting…"}</span>
        <h1 className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold">{detail.title}</h1>
        <span className="flex w-32 items-center justify-end gap-3"><span className="tabular text-[13px] text-[#8C887B]">{mmss(seconds)}</span>
          <button type="button" onClick={copy} aria-label="Copy meeting link" title="Copy meeting link" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#B5B5B5] transition-colors hover:bg-[#2E2E2E] hover:text-[#EDEDED]"><Link2 size={17} /></button></span>
      </header>

      <div className="absolute inset-0 flex">
        <main className="min-w-0 flex-1 px-3 pb-28 pt-14 md:px-5">{stage}</main>
        {panel && (
          <aside aria-label="Meeting panel" className="z-40 flex w-[min(92vw,390px)] shrink-0 flex-col border-l border-white/[0.07] bg-[#191919] pb-24 max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:shadow-[-20px_0_50px_-20px_rgba(0,0,0,.8)]">
            <div className="flex shrink-0 items-center gap-2 px-4 py-3"><div className="min-w-0 flex-1 overflow-x-auto"><SlidingTabs label="Meeting panel" value={panel} onChange={setPanel} items={tabs} /></div>
              <button type="button" onClick={() => setPanel(null)} aria-label="Close panel" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${MUTED} hover:bg-[#2E2E2E] hover:text-[#EDEDED]`}><X size={18} /></button></div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 pt-2">
              {panel === "people" && <PeoplePanel people={people} />}
              {panel === "chat" && <ChatPanel lines={r.chat} send={r.sendChat} />}
              {panel === "work" && detail.task && <WorkPanel taskId={detail.task.id} say={setToast} />}
              {panel === "notes" && <NotesPanel detail={detail} notes={notes} setNotes={setNotes} refresh={refresh} say={setToast} />}
            </div>
          </aside>
        )}
      </div>

      <div className={`pointer-events-none absolute inset-x-0 bottom-5 z-50 flex justify-center px-3 transition-all duration-300 ${hide ? "translate-y-4 opacity-0" : "opacity-100"}`}>
        <div className="pointer-events-auto flex items-center gap-1 rounded-2xl bg-[#232323]/95 p-1.5 shadow-[0_18px_50px_-18px_rgba(0,0,0,.9)] ring-1 ring-white/[0.06] backdrop-blur">
          <DockBtn label={mic ? "Mute (M)" : "Unmute (M)"} off={!mic} onClick={() => lp && toggle(() => lp.setMicrophoneEnabled(!mic))}>{mic ? <Mic size={20} /> : <MicOff size={20} />}</DockBtn>
          <DockBtn label={cam ? "Turn camera off (V)" : "Turn camera on (V)"} off={!cam} onClick={() => lp && toggle(() => lp.setCameraEnabled(!cam))}>{cam ? <Video size={20} /> : <VideoOff size={20} />}</DockBtn>
          <DockBtn label={share ? "Stop sharing" : "Share screen"} on={share} hideSm onClick={() => lp && toggle(() => lp.setScreenShareEnabled(!share))}>{share ? <MonitorOff size={20} /> : <MonitorUp size={20} />}</DockBtn>
          <span className="mx-1.5 h-7 w-px bg-white/10" />
          <DockBtn label="People (P)" on={panel === "people"} onClick={() => open("people")}><Users size={20} /></DockBtn>
          <DockBtn label="Chat (C)" on={panel === "chat"} dot={r.unread > 0 && panel !== "chat"} onClick={() => open("chat")}><MessageSquare size={20} /></DockBtn>
          {detail.task && <DockBtn label="Work under review" on={panel === "work"} onClick={() => open("work")}><BadgeCheck size={20} /></DockBtn>}
          <DockBtn label="Notes and actions" on={panel === "notes"} onClick={() => open("notes")}><NotebookPen size={20} /></DockBtn>
          <span className="mx-1.5 h-7 w-px bg-white/10" />
          <div ref={leaveRef} className="relative">
            <button type="button" onClick={() => setLeaveOpen((v) => !v)} aria-haspopup="menu" aria-expanded={leaveOpen} className="flex h-12 items-center gap-2 rounded-xl bg-[#EFEFEF] px-4 text-[15px] font-semibold text-[#1F1F1F] transition-colors hover:bg-[#D7D7D7]"><PhoneOff size={18} /> Leave</button>
            {leaveOpen && (
              <div role="menu" className="absolute bottom-full right-0 mb-2 w-56 rounded-xl bg-[#303030] p-1.5 shadow-[0_18px_50px_-18px_rgba(0,0,0,.9)]">
                <button type="button" role="menuitem" onClick={() => r.leave("left")} className="flex h-10 w-full items-center rounded-lg px-3 text-[14.5px] font-medium hover:bg-[#4F4F4F]">Leave meeting</button>
                {detail.isHost && <button type="button" role="menuitem" onClick={endAll} className="flex h-10 w-full items-center rounded-lg px-3 text-[14.5px] font-medium text-[#DE6E78] hover:bg-[#4F4F4F]">End for everyone</button>}
              </div>
            )}
          </div>
        </div>
      </div>
      {toast && <div role="status" className="fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium shadow-pop">{toast}</div>}
    </div>
  );
}