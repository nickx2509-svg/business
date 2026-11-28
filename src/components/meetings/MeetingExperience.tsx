"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mic, MicOff, Video, VideoOff } from "lucide-react";
import { createLocalVideoTrack, type LocalVideoTrack } from "livekit-client";
import MeetingRoom from "./MeetingRoom";
import { BLUE, Initial, MUTED } from "./roomUi";
import { KindTag, clock, dayLabel, startsIn } from "./meetingUi";
import { meetingApi, useMeeting } from "../../hook/meetings/useMeetings";
import type { EndKind } from "../../hook/meetings/useRoom";
import { toFailure } from "../../lib/api/api-client";

const Screen = ({ children }: { children: React.ReactNode }) => <div className="fixed inset-0 z-[65] overflow-y-auto bg-[#141414] text-[#EDEDED]">{children}</div>;

const END: Record<EndKind, { title: string; text: string }> = {
  left: { title: "You left the meeting", text: "You can rejoin while it is still open." },
  ended: { title: "The host ended the meeting", text: "Notes and action items are saved with the meeting." },
  duplicate: { title: "You joined from another place", text: "This tab was disconnected because the same account joined from another tab or device." },
  removed: { title: "You were removed from the meeting", text: "Ask the host if you should be in this call." },
  lost: { title: "The connection was lost", text: "Your internet or the video server dropped. You can try to rejoin." },
};

function Message({ slug, title, text }: { slug: string; title: string; text: string }) {
  return <Screen><div className="flex min-h-full flex-col items-center justify-center gap-3 px-6 text-center"><p className="text-[22px] font-semibold">{title}</p><p className={`max-w-sm text-[15.5px] ${MUTED}`}>{text}</p><Link href={`/${slug}/meetings`} className="btn-solid mt-4">Back to meetings</Link></div></Screen>;
}

function Preview({ track }: { track: LocalVideoTrack }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return; track.attach(el); return () => { track.detach(el); }; }, [track]);
  return <video ref={ref} autoPlay playsInline muted className="h-full w-full object-cover" style={{ transform: "scaleX(-1)" }} />;
}

export default function MeetingExperience({ slug, id, meName, meId }: { slug: string; id: string; meName: string; meId: string }) {
  const m = useMeeting(id);
  const [stage, setStage] = useState<"lobby" | "room" | "over">("lobby");
  const [conn, setConn] = useState<{ url: string; token: string } | null>(null);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [track, setTrack] = useState<LocalVideoTrack | null>(null);
  const [camNote, setCamNote] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [end, setEnd] = useState<EndKind>("left");
  const [why, setWhy] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (stage !== "lobby" || !cam) { setTrack(null); return; }
    let stop = false; let t: LocalVideoTrack | undefined;
    createLocalVideoTrack().then((v) => { if (stop) return v.stop(); t = v; setTrack(v); setCamNote(null); })
      .catch(() => { setCamNote("Camera is blocked. You can still join without it."); setCam(false); });
    return () => { stop = true; t?.stop(); };
  }, [cam, stage]);

  const d = m.detail;
  if (m.loading) return <Screen><div className={`flex min-h-full items-center justify-center text-[15px] ${MUTED}`}>Loading meeting…</div></Screen>;
  if (m.error || !d) return <Message slug={slug} title="Meeting not found" text="The link may be wrong, the meeting was cancelled, or you were not invited." />;
  if (d.phase === "ended" && stage === "lobby") return <Message slug={slug} title="This meeting has ended" text="Notes and action items are on the Meetings page, under Past." />;

  const join = async () => {
    setJoining(true); setErr(null);
    try { setConn(await meetingApi.join(id)); setStage("room"); } catch (e) { setErr(toFailure(e).message); }
    setJoining(false);
  };

  if (stage === "room" && conn) {
    return <MeetingRoom key={conn.token} url={conn.url} token={conn.token} detail={d} meId={meId} startMic={mic} startCam={cam} shareLink={`${window.location.origin}/${slug}/meetings/${id}`} refresh={m.refresh}
      onExit={(k, w) => { setEnd(k); setWhy(w ?? null); setStage("over"); m.refresh(); }} />;
  }

  if (stage === "over") {
    const todo = d.actions.filter((a) => !a.done).length;
    const canRejoin = d.phase !== "ended" && end !== "ended" && end !== "removed";
    return (
      <Screen><div className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-6 py-12">
        <h1 className="text-[30px] font-semibold tracking-tight">{END[end].title}</h1>
        <p className={`mt-3 text-[16px] leading-7 ${MUTED}`}>{END[end].text}</p>
        {why && end === "lost" && <p className="mt-3 font-mono text-[12.5px] text-[#7F7A69]">Reason: {why}</p>}

        <div className="mt-8 border-t border-white/[0.08] pt-6">
          <p className="text-[17px] font-semibold">{d.title}</p>
          <p className={`mt-1 text-[14px] ${MUTED}`}>{d.members.length} invited · {d.members.filter((p) => p.joined).length} joined</p>
          {d.notes && <p className="font-detail mt-5 whitespace-pre-wrap text-[17px] leading-8 text-[#D6D3CA]">{d.notes}</p>}
          {d.actions.length > 0 && <ul className="mt-5 divide-y divide-white/[0.08] rounded-xl bg-[#1E1E1E]">{d.actions.map((a) => <li key={a.id} className="flex items-center gap-3 px-4 py-3 text-[15px]"><span className="min-w-0 flex-1 truncate">{a.text}</span><span className={`text-[13px] ${MUTED}`}>{a.assignee.split(" ")[0]}</span>{a.done && <span className="text-[12.5px]" style={{ color: BLUE }}>Task created</span>}</li>)}</ul>}
        </div>

        {info && <p className="mt-5 text-[14.5px]" style={{ color: BLUE }}>{info}</p>}
        {err && <p role="alert" className="mt-5 text-[14.5px] text-[#DE6E78]">{err}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          {canRejoin && <button type="button" onClick={join} disabled={joining} className="btn-solid">{joining ? "Joining…" : "Rejoin"}</button>}
          {d.isHost && todo > 0 && <button type="button" onClick={async () => { try { const r = await meetingApi.makeTasks(id); setInfo(r.failed.length ? `${r.created} created. ${r.failed[0].error}` : `${r.created} tasks created`); m.refresh(); } catch (e) { setInfo(toFailure(e).message); } }} className="btn-quiet">Create {todo} {todo === 1 ? "task" : "tasks"}</button>}
          <Link href={`/${slug}/meetings`} className="btn-quiet">Back to meetings</Link>
        </div>
      </div></Screen>
    );
  }

  /* ---------------- lobby ---------------- */
  const round = "flex h-12 w-12 items-center justify-center rounded-full transition-colors";
  return (
    <Screen><div className="mx-auto flex min-h-full max-w-[1100px] flex-col justify-center gap-8 px-5 py-8">
      <Link href={`/${slug}/meetings`} className={`inline-flex w-fit items-center gap-2 text-[14.5px] ${MUTED} transition-colors hover:text-[#EDEDED]`}><ArrowLeft size={16} /> Meetings</Link>
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div>
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#1E1E1E]" style={{ boxShadow: "0 0 0 1px rgba(255,255,255,.06)" }}>
            {cam && track ? <Preview track={track} /> : <div className="flex h-full flex-col items-center justify-center gap-3"><Initial name={meName} size={96} /><p className={`text-[14px] ${MUTED}`}>{camNote ?? (cam ? "Starting camera…" : "Camera is off")}</p></div>}
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2.5">
              <button type="button" onClick={() => setMic(!mic)} aria-pressed={!mic} aria-label={mic ? "Mute" : "Unmute"} className={`${round} ${mic ? "bg-black/55 backdrop-blur hover:bg-black/70" : "bg-[#EFEFEF] text-[#1F1F1F]"}`}>{mic ? <Mic size={20} /> : <MicOff size={20} />}</button>
              <button type="button" onClick={() => setCam(!cam)} aria-pressed={!cam} aria-label={cam ? "Turn camera off" : "Turn camera on"} className={`${round} ${cam ? "bg-black/55 backdrop-blur hover:bg-black/70" : "bg-[#EFEFEF] text-[#1F1F1F]"}`}>{cam ? <Video size={20} /> : <VideoOff size={20} />}</button>
            </div>
          </div>
          <p className={`mt-3 text-[13px] ${MUTED}`}>Your camera and microphone stay on this device until you join.</p>
        </div>

        <div>
          <KindTag kind={d.kind} />
          <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-tight">{d.title}</h1>
          <p className={`mt-2 text-[15.5px] ${MUTED}`} suppressHydrationWarning>{dayLabel(d.startAt)}, {clock(d.startAt)} · {d.durationMin} min{d.phase === "upcoming" ? ` · ${startsIn(d.startAt)}` : ""}</p>
          {d.agenda && <p className="font-detail mt-5 text-[17px] leading-8 text-[#C9C6BC]">{d.agenda}</p>}
          {d.task && <p className="mt-5 text-[15px]"><span className={`block text-[12.5px] ${MUTED}`}>Task under review</span><span className="font-mono text-[#7F7A69]">{d.task.key}</span> {d.task.title}</p>}

          <div className="mt-7 border-t border-white/[0.08] pt-5">
            <p className={`mb-3 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>Invited · {d.members.length}</p>
            <ul className="space-y-2.5">{d.members.map((p) => <li key={p.id} className="flex items-center gap-3"><Initial name={p.name} size={30} /><span className="min-w-0 flex-1 truncate text-[15px]">{p.name}</span><span className={`text-[13px] ${MUTED}`}>{p.isHost ? "Host" : p.joined ? "Joined" : ""}</span></li>)}</ul>
          </div>

          {err && <p role="alert" className="mt-5 text-[14.5px] text-[#DE6E78]">{err}</p>}
          <button type="button" onClick={join} disabled={joining || d.phase === "upcoming"} className="btn-solid mt-7 !h-12 w-full !text-[16px]">{joining ? "Joining…" : d.phase === "upcoming" ? "Opens 10 minutes before the start" : "Join now"}</button>
        </div>
      </div>
    </div></Screen>
  );
}