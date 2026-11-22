"use client";

import { useEffect, useRef, useState } from "react";
import { DisconnectReason, Room, RoomEvent, Track, type Participant } from "livekit-client";
import { FileText, Hand, Image as ImageIcon, MessageSquare, Mic, MicOff, MonitorOff, MonitorUp, NotebookPen, PhoneOff, Plus, Trash2, Users, Video, VideoOff, BadgeCheck, X } from "lucide-react";
import { taskApi, useTask } from "../../hook/useTask"
import { meetingApi, type Detail } from "../../hook/meetings/useMeetings";
import { toFailure } from "../../lib/api/api-client";
import { mmss } from "./meetingUi";

export function Dark({ name, size = 40 }: { name: string; size?: number }) {
  return <span style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }} className="flex shrink-0 items-center justify-center rounded-full bg-white/[0.14] font-medium text-white">{(Array.from(name.trim())[0] ?? "?").toUpperCase()}</span>;
}

function Vid({ track, mirror, fit = "cover" }: { track?: Track; mirror?: boolean; fit?: "cover" | "contain" }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = ref.current; if (!el || !track) return; track.attach(el); return () => { track.detach(el); }; }, [track]);
  return <video ref={ref} autoPlay playsInline muted className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"}`} style={mirror ? { transform: "scaleX(-1)" } : undefined} />;
}

function Tile({ p, compact }: { p: Participant; compact?: boolean }) {
  const cam = p.getTrackPublication(Track.Source.Camera);
  const mic = p.getTrackPublication(Track.Source.Microphone);
  const showVideo = !!cam?.track && !cam.isMuted;
  const muted = !mic || mic.isMuted;
  return (
    <div className={`relative flex items-center justify-center overflow-hidden rounded-2xl bg-[#232323] ${compact ? "h-full w-[200px] shrink-0" : "h-full w-full"} ${p.isSpeaking ? "ring-2 ring-[#9DB07A]" : "ring-1 ring-white/10"}`}>
      {showVideo ? <Vid track={cam!.track} mirror={p.isLocal} /> : <Dark name={p.name || "?"} size={compact ? 46 : 84} />}
      <div className="absolute bottom-2.5 left-2.5 flex max-w-[85%] items-center gap-2 rounded-md bg-black/55 px-2.5 py-1 text-[14px] text-white">
        {muted && <MicOff size={13} strokeWidth={2} className="shrink-0 text-[#E6A08A]" />}
        <span className="truncate">{p.isLocal ? `${p.name} (you)` : p.name}</span>
      </div>
    </div>
  );
}

const ctl = "flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-100";
const idle = "bg-white/[0.10] text-white hover:bg-white/[0.18]";
const lit = "bg-white text-[#161616] hover:bg-white/90";
const input = "w-full rounded-lg border border-white/10 bg-white/[0.05] px-3.5 text-[15px] text-white outline-none placeholder:text-[#6F6F6F] focus:border-white/25";

/* ---------- Work panel: the real task, its proof, and the real verify buttons ---------- */
function WorkPanel({ taskId, notify }: { taskId: string; notify: (m: string) => void }) {
  const t = useTask(taskId);
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const d = t.detail;
  if (!d) return <p className="text-[15px] text-[#9A9A9A]">{t.loading ? "Loading the task…" : t.error ?? "Task not available."}</p>;
  const proofs = d.files.filter((f) => f.kind === "PROOF");

  const run = async (id: string, needsNote: boolean) => {
    if (needsNote && pending !== id) return setPending(id);
    try { await taskApi.transition(d.task.id, id, needsNote ? note : ""); notify("Done"); setPending(null); setNote(""); t.refresh(); }
    catch (e) { notify(toFailure(e).message); }
  };
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-white/10 p-4">
        <p className="font-mono text-[13px] text-[#8E8E8E]">{d.task.key}</p>
        <p className="mt-1 text-[17px] font-semibold">{d.task.title}</p>
        <p className="mt-2 text-[14.5px] text-[#B5B5B5]">{d.task.assignee.name} · {d.task.status.toLowerCase().replace(/_/g, " ")}</p>
      </div>
      <div>
        <p className="mb-2 text-[14px] text-[#8E8E8E]">Submitted proof</p>
        {proofs.length === 0 ? <p className="rounded-lg border border-dashed border-white/10 px-3 py-5 text-center text-[14.5px] text-[#7E7E7E]">No proof files.</p> : (
          <ul className="space-y-2">{proofs.map((f) => (
            <li key={f.id}><a href={taskApi.fileUrl(d.task.id, f.id)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg border border-white/10 px-3.5 py-3 hover:bg-white/[0.06]">
              {f.mime.startsWith("image/") ? <ImageIcon size={18} strokeWidth={1.5} className="text-[#9A9A9A]" /> : <FileText size={18} strokeWidth={1.5} className="text-[#9A9A9A]" />}
              <span className="min-w-0 flex-1 truncate text-[15px]">{f.name}</span></a></li>))}</ul>
        )}
      </div>
      {pending ? (
        <div className="space-y-2">
          <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={1000} placeholder="What needs to change?" aria-label="What needs to change" className={`${input} resize-none py-2.5`} />
          <div className="flex gap-2"><button type="button" onClick={() => setPending(null)} className="h-11 flex-1 rounded-lg text-[15px] text-[#B5B5B5] hover:bg-white/[0.07]">Cancel</button><button type="button" onClick={() => run(pending, true)} className="h-11 flex-1 rounded-lg bg-[#C9694A] text-[15px] font-medium text-white">Send back</button></div>
        </div>
      ) : d.actions.length ? (
        <div className="flex flex-wrap gap-2">{d.actions.map((a) => <button key={a.id} type="button" onClick={() => run(a.id, a.needsNote)} className={`h-11 flex-1 rounded-lg px-4 text-[15px] font-medium ${a.tone === "primary" ? "bg-white text-[#161616]" : "border border-white/15 hover:bg-white/[0.07]"}`}>{a.label}</button>)}</div>
      ) : <p className="text-[14.5px] leading-5 text-[#8E8E8E]">Nothing for you to do on this task.</p>}
    </div>
  );
}

/* ---------- Notes and action items ---------- */
function NotesPanel({ detail, refresh, notify }: { detail: Detail; refresh: () => void; notify: (m: string) => void }) {
  const [notes, setNotes] = useState(detail.notes);
  const [text, setText] = useState("");
  const [who, setWho] = useState(detail.members[0]?.id ?? "");
  const first = useRef(true);

  useEffect(() => {
    if (!detail.isHost) return;
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => meetingApi.update(detail.id, { notes }).catch((e) => notify(toFailure(e).message)), 800); // saves 0.8 s after you stop typing
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes]);

  const act = async (fn: () => Promise<unknown>) => { try { await fn(); refresh(); } catch (e) { notify(toFailure(e).message); } };
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="mt-notes" className="mb-2 block text-[14px] text-[#8E8E8E]">{detail.isHost ? "Notes (saved automatically)" : "Notes from the host"}</label>
        <textarea id="mt-notes" value={detail.isHost ? notes : detail.notes} readOnly={!detail.isHost} onChange={(e) => setNotes(e.target.value)} rows={7} maxLength={5000} placeholder={detail.isHost ? "Decisions, numbers, anything worth keeping" : "The host has not written notes yet."} className={`${input} resize-none py-3`} />
      </div>
      <div>
        <p className="mb-2 text-[14px] text-[#8E8E8E]">Action items · {detail.actions.length}</p>
        {detail.actions.length > 0 && <ul className="mb-3 divide-y divide-white/10 rounded-lg border border-white/10">{detail.actions.map((a) => (
          <li key={a.id} className="flex items-center gap-2 px-3.5 py-3 text-[15px]"><span className="min-w-0 flex-1 truncate">{a.text}</span><span className="text-[13.5px] text-[#8E8E8E]">{a.assignee.split(" ")[0]}</span>
            {a.canRemove && <button type="button" onClick={() => act(() => meetingApi.update(detail.id, { removeAction: a.id }))} aria-label="Remove item" className="text-[#8E8E8E] hover:text-white"><Trash2 size={15} strokeWidth={1.7} /></button>}</li>))}</ul>}
        <form onSubmit={(e) => { e.preventDefault(); if (text.trim().length < 2) return; act(async () => { await meetingApi.update(detail.id, { addAction: { text, assigneeId: who } }); setText(""); }); }} className="space-y-2">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="Who needs to do what?" aria-label="Action item" className={`${input} h-11`} />
          <div className="flex gap-2">
            <select value={who} onChange={(e) => setWho(e.target.value)} aria-label="Assign to" className={`${input} h-11 flex-1`}>{detail.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
            <button type="submit" disabled={text.trim().length < 2} className="flex h-11 items-center gap-1.5 rounded-lg bg-white px-4 text-[15px] font-medium text-[#161616] disabled:opacity-40"><Plus size={15} strokeWidth={2} /> Add</button>
          </div>
        </form>
        <p className="mt-2 text-[13px] leading-5 text-[#7E7E7E]">After the call, the host can turn these into tasks.</p>
      </div>
    </div>
  );
}

/* ---------- The room ---------- */
type Props = { url: string; token: string; detail: Detail; startMic: boolean; startCam: boolean; shareLink: string; refresh: () => void; onExit: (endedByHost: boolean) => void };

export default function MeetingRoom({ url, token, detail, startMic, startCam, shareLink, refresh, onExit }: Props) {
  const [room] = useState(() => new Room({ adaptiveStream: true, dynacast: true }));
  const [, setTick] = useState(0);
  const [state, setState] = useState<"connecting" | "live" | "error">("connecting");
  const [seconds, setSeconds] = useState(0);
  const [panel, setPanel] = useState<"people" | "work" | "notes" | null>(detail.task ? "work" : null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const exit = useRef(onExit);
  exit.current = onExit;

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { const t = setInterval(() => setSeconds((s) => s + 1), 1000); return () => clearInterval(t); }, []);

  useEffect(() => {
    let off = false;
    const bump = () => setTick((n) => n + 1);
    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind === Track.Kind.Audio) { const el = track.attach(); el.style.display = "none"; document.body.appendChild(el); } // remote audio must be in the page to be heard
      bump();
    });
    room.on(RoomEvent.TrackUnsubscribed, (track) => { track.detach().forEach((e) => e.remove()); bump(); });
    [RoomEvent.ParticipantConnected, RoomEvent.ParticipantDisconnected, RoomEvent.TrackMuted, RoomEvent.TrackUnmuted, RoomEvent.ActiveSpeakersChanged, RoomEvent.LocalTrackPublished, RoomEvent.LocalTrackUnpublished, RoomEvent.TrackPublished]
      .forEach((ev) => room.on(ev as RoomEvent.TrackMuted, bump));
    room.on(RoomEvent.Disconnected, (reason) => { if (!off) exit.current(reason === DisconnectReason.ROOM_DELETED); });

    room.connect(url, token).then(async () => {
      if (off) return;
      setState("live");
      await room.localParticipant.setMicrophoneEnabled(startMic).catch(() => undefined);
      await room.localParticipant.setCameraEnabled(startCam).catch(() => undefined);
      setTick((n) => n + 1);
    }).catch(() => !off && setState("error"));

    return () => { off = true; room.removeAllListeners(); room.disconnect(); document.querySelectorAll("audio[data-lk-audio]").forEach((e) => e.remove()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lp = room.localParticipant;
  const everyone: Participant[] = [lp, ...Array.from(room.remoteParticipants.values())];
  const sharer = everyone.find((p) => { const s = p.getTrackPublication(Track.Source.ScreenShare); return !!s?.track && !s.isMuted; });
  const cols = everyone.length <= 1 ? 1 : everyone.length <= 4 ? 2 : everyone.length <= 9 ? 3 : 4;

  const toggle = async (fn: () => Promise<unknown>) => { try { await fn(); setTick((n) => n + 1); } catch (e) { setToast(e instanceof Error && /permission|denied/i.test(e.message) ? "Allow access in your browser first." : "That did not work."); } };
  const copy = async () => { try { await navigator.clipboard.writeText(shareLink); setToast("Meeting link copied"); } catch { setToast("Could not copy the link"); } };
  const endAll = async () => { try { await meetingApi.end(detail.id); } catch (e) { setToast(toFailure(e).message); return; } room.disconnect(); };
  const joined = new Set(everyone.map((p) => p.identity));
  const tab = (id: "people" | "work" | "notes", l: string, I: typeof Users) => <button type="button" onClick={() => setPanel((c) => (c === id ? null : id))} aria-pressed={panel === id} aria-label={l} title={l} className={`${ctl} ${panel === id ? lit : idle}`}><I size={20} strokeWidth={1.7} /></button>;

  return (
    <div className="fixed inset-0 z-[65] flex bg-[#161616] text-white">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-4 px-5">
          <div className="min-w-0 flex-1"><h1 className="truncate text-[18px] font-semibold">{detail.title}</h1><p className="tabular text-[14px] text-[#8E8E8E]">{mmss(seconds)} · {everyone.length} in the call · code {detail.code}</p></div>
          <button type="button" onClick={copy} className="h-10 rounded-lg bg-white/[0.08] px-4 text-[14.5px] hover:bg-white/[0.14]">Copy link</button>
        </header>

        <div className="relative min-h-0 flex-1 px-5 pb-3">
          {state === "connecting" && <div className="flex h-full items-center justify-center text-[16px] text-[#9A9A9A]">Connecting…</div>}
          {state === "error" && <div className="flex h-full flex-col items-center justify-center gap-3 text-center"><p className="text-[18px]">Could not connect to the call.</p><button type="button" onClick={() => exit.current(false)} className="h-11 rounded-lg bg-white px-5 text-[15px] font-medium text-[#161616]">Back to meetings</button></div>}
          {state === "live" && (sharer ? (
            <div className="flex h-full flex-col gap-3">
              <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-black ring-1 ring-white/10"><Vid track={sharer.getTrackPublication(Track.Source.ScreenShare)?.track} fit="contain" /><span className="absolute left-3 top-3 rounded-lg bg-black/60 px-3 py-1.5 text-[14px]">{sharer.isLocal ? "You are sharing your screen" : `${sharer.name} is sharing`}</span></div>
              <div className="flex h-[120px] shrink-0 gap-3 overflow-x-auto">{everyone.map((p) => <Tile key={p.identity} p={p} compact />)}</div>
            </div>
          ) : (
            <div className="grid h-full gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: "minmax(0, 1fr)" }}>{everyone.map((p) => <Tile key={p.identity} p={p} />)}</div>
          ))}
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-3 px-5 pb-6 pt-2">
          <button type="button" onClick={() => toggle(() => lp.setMicrophoneEnabled(!lp.isMicrophoneEnabled))} aria-pressed={!lp.isMicrophoneEnabled} aria-label={lp.isMicrophoneEnabled ? "Mute" : "Unmute"} title={lp.isMicrophoneEnabled ? "Mute" : "Unmute"} className={`${ctl} ${lp.isMicrophoneEnabled ? idle : lit}`}>{lp.isMicrophoneEnabled ? <Mic size={20} strokeWidth={1.7} /> : <MicOff size={20} strokeWidth={1.7} />}</button>
          <button type="button" onClick={() => toggle(() => lp.setCameraEnabled(!lp.isCameraEnabled))} aria-pressed={!lp.isCameraEnabled} aria-label={lp.isCameraEnabled ? "Turn camera off" : "Turn camera on"} title="Camera" className={`${ctl} ${lp.isCameraEnabled ? idle : lit}`}>{lp.isCameraEnabled ? <Video size={20} strokeWidth={1.7} /> : <VideoOff size={20} strokeWidth={1.7} />}</button>
          <button type="button" onClick={() => toggle(() => lp.setScreenShareEnabled(!lp.isScreenShareEnabled))} aria-pressed={lp.isScreenShareEnabled} aria-label={lp.isScreenShareEnabled ? "Stop sharing" : "Share screen"} title="Share screen" className={`${ctl} ${lp.isScreenShareEnabled ? lit : idle}`}>{lp.isScreenShareEnabled ? <MonitorOff size={20} strokeWidth={1.7} /> : <MonitorUp size={20} strokeWidth={1.7} />}</button>
          <span className="mx-1 hidden h-7 w-px bg-white/10 sm:block" />
          {tab("people", "People", Users)}
          {detail.task && tab("work", "Work", BadgeCheck)}
          {tab("notes", "Notes and actions", NotebookPen)}
          <span className="mx-1 hidden h-7 w-px bg-white/10 sm:block" />
          <div className="relative">
            <button type="button" onClick={() => setLeaveOpen((v) => !v)} aria-haspopup="menu" aria-expanded={leaveOpen} aria-label="Leave" title="Leave" className={`${ctl} bg-[#C9694A] text-white hover:bg-[#B85C3F]`}><PhoneOff size={20} strokeWidth={1.8} /></button>
            {leaveOpen && (
              <div role="menu" className="absolute bottom-full right-0 mb-2 w-56 rounded-xl border border-white/10 bg-[#191919] p-1.5">
                <button type="button" role="menuitem" onClick={() => room.disconnect()} className="flex h-11 w-full items-center rounded-lg px-3 text-[15px] text-[#D2D2D2] hover:bg-white/[0.07]">Leave meeting</button>
                {detail.isHost && <button type="button" role="menuitem" onClick={endAll} className="flex h-11 w-full items-center rounded-lg px-3 text-[15px] text-[#E6A08A] hover:bg-white/[0.07]">End for everyone</button>}
              </div>
            )}
          </div>
        </div>
      </div>

      {panel && (
        <aside aria-label="Meeting panel" className="absolute inset-y-0 right-0 z-20 flex w-full max-w-[400px] flex-col border-l border-white/10 bg-[#1C1C1C] lg:static lg:z-auto lg:w-[380px] lg:max-w-none lg:shrink-0">
          <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-5">
            <h2 className="flex-1 text-[17px] font-semibold">{{ people: "People", work: "Work", notes: "Notes and actions" }[panel]}</h2>
            <button type="button" onClick={() => setPanel(null)} aria-label="Close panel" className="flex h-10 w-10 items-center justify-center rounded-lg text-[#8E8E8E] hover:bg-white/[0.08] hover:text-white"><X size={18} strokeWidth={1.6} /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {panel === "people" && (
              <ul className="space-y-1">
                {detail.members.map((m) => { const here = joined.has(m.id); const p = everyone.find((x) => x.identity === m.id); const muted = !p?.getTrackPublication(Track.Source.Microphone) || p.getTrackPublication(Track.Source.Microphone)?.isMuted; return (
                  <li key={m.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5"><Dark name={m.name} size={36} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-[16px]">{m.name}{m.isHost && <span className="ml-2 text-[13px] text-[#9DB07A]">Host</span>}</span><span className="block text-[13.5px] text-[#8E8E8E]">{here ? "In the call" : m.joined ? "Left" : "Not joined yet"}</span></span>
                    {here && muted && <MicOff size={15} strokeWidth={1.8} className="text-[#E6A08A]" aria-label="Muted" />}</li>); })}
              </ul>
            )}
            {panel === "work" && detail.task && <WorkPanel taskId={detail.task.id} notify={setToast} />}
            {panel === "notes" && <NotesPanel detail={detail} refresh={refresh} notify={setToast} />}
          </div>
        </aside>
      )}
      {toast && <div role="status" className="fixed bottom-28 left-1/2 z-[90] -translate-x-1/2 rounded-lg bg-white px-5 py-3 text-[15px] font-medium text-[#161616]">{toast}</div>}
    </div>
  );
}