"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mic, MicOff, Video, VideoOff } from "lucide-react";
import { createLocalVideoTrack, type LocalVideoTrack } from "livekit-client";
import MeetingRoom, { Dark } from "./MeetingRoom";
import { KindTag, clock, dayLabel, startsIn } from "./meetingUi";
import { meetingApi, useMeeting } from "../../hook/meetings/useMeetings";
import { toFailure } from "../../lib/api/api-client";
import { useRef } from "react";

const Screen = ({ children }: { children: React.ReactNode }) => <div className="fixed inset-0 z-[65] overflow-y-auto bg-[#161616] text-white">{children}</div>;

function Message({ slug, title, text }: { slug: string; title: string; text: string }) {
  return <Screen><div className="flex min-h-full flex-col items-center justify-center gap-3 px-6 text-center"><p className="text-[22px] font-semibold">{title}</p><p className="max-w-sm text-[16px] text-[#9A9A9A]">{text}</p><Link href={`/${slug}/meetings`} className="mt-3 flex h-12 items-center rounded-lg bg-white px-6 text-[16px] font-medium text-[#161616]">Back to meetings</Link></div></Screen>;
}

function Preview({ track }: { track: LocalVideoTrack }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return; track.attach(el); return () => { track.detach(el); }; }, [track]);
  return <video ref={ref} autoPlay playsInline muted className="h-full w-full object-cover" style={{ transform: "scaleX(-1)" }} />;
}

export default function MeetingExperience({ slug, id, meName }: { slug: string; id: string; meName: string }) {
  const m = useMeeting(id);
  const [stage, setStage] = useState<"lobby" | "room" | "over">("lobby");
  const [conn, setConn] = useState<{ url: string; token: string } | null>(null);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [track, setTrack] = useState<LocalVideoTrack | null>(null);
  const [camNote, setCamNote] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [byHost, setByHost] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  /* camera preview in the lobby; always released when you leave the lobby */
  useEffect(() => {
    if (stage !== "lobby" || !cam) { setTrack(null); return; }
    let stop = false;
    let t: LocalVideoTrack | undefined;
    createLocalVideoTrack().then((v) => { if (stop) return v.stop(); t = v; setTrack(v); setCamNote(null); })
      .catch(() => { setCamNote("Camera is blocked. You can still join without it."); setCam(false); });
    return () => { stop = true; t?.stop(); };
  }, [cam, stage]);

  const d = m.detail;
  if (m.loading) return <Screen><div className="flex min-h-full items-center justify-center text-[16px] text-[#8E8E8E]">Loading meeting…</div></Screen>;
  if (m.error || !d) return <Message slug={slug} title="Meeting not found" text="The link may be wrong, the meeting was cancelled, or you were not invited." />;
  if (d.phase === "ended" && stage === "lobby") return <Message slug={slug} title="This meeting has ended" text="Notes and action items are on the Meetings page, under Past." />;

  const join = async () => {
    setJoining(true); setErr(null);
    try { const r = await meetingApi.join(id); setConn(r); setStage("room"); }
    catch (e) { setErr(toFailure(e).message); setJoining(false); }
  };

  if (stage === "room" && conn) {
    return <MeetingRoom url={conn.url} token={conn.token} detail={d} startMic={mic} startCam={cam} shareLink={`${window.location.origin}/${slug}/meetings/${id}`} refresh={m.refresh}
      onExit={(ended) => { setByHost(ended); setStage("over"); m.refresh(); }} />;
  }

  if (stage === "over") {
    const todo = d.actions.filter((a) => !a.done).length;
    return (
      <Screen><div className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-6 py-10">
        <p className="text-[15px] text-[#8E8E8E]">{byHost ? "The host ended the meeting" : "You left the meeting"}</p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-tight">{d.title}</h1>
        {d.notes && <p className="mt-5 whitespace-pre-wrap text-[16px] leading-7 text-[#D2D2D2]">{d.notes}</p>}
        {d.actions.length > 0 && <ul className="mt-5 divide-y divide-white/10 rounded-xl border border-white/10">{d.actions.map((a) => <li key={a.id} className="flex items-center gap-3 px-4 py-3 text-[16px]"><span className="min-w-0 flex-1 truncate">{a.text}</span><span className="text-[14px] text-[#8E8E8E]">{a.assignee.split(" ")[0]}</span>{a.done && <span className="text-[13.5px] text-[#9DB07A]">Task created</span>}</li>)}</ul>}
        {info && <p className="mt-4 text-[15px] text-[#9DB07A]">{info}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          {d.isHost && todo > 0 && <button type="button" onClick={async () => { try { const r = await meetingApi.makeTasks(id); setInfo(r.failed.length ? `${r.created} created. ${r.failed[0].error}` : `${r.created} tasks created`); m.refresh(); } catch (e) { setInfo(toFailure(e).message); } }} className="h-12 rounded-lg bg-white px-6 text-[16px] font-medium text-[#161616]">Create {todo} {todo === 1 ? "task" : "tasks"}</button>}
          <Link href={`/${slug}/meetings`} className="flex h-12 items-center rounded-lg border border-white/15 px-6 text-[16px] hover:bg-white/[0.07]">Back to meetings</Link>
        </div>
      </div></Screen>
    );
  }

  const btn = "flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-100";
  return (
    <Screen><div className="mx-auto flex min-h-full max-w-5xl flex-col justify-center gap-6 px-5 py-8">
      <Link href={`/${slug}/meetings`} className="inline-flex w-fit items-center gap-2 text-[15px] text-[#9A9A9A] hover:text-white"><ArrowLeft size={16} strokeWidth={1.7} /> Meetings</Link>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#232323] ring-1 ring-white/10">
            {cam && track ? <Preview track={track} /> : <div className="flex h-full flex-col items-center justify-center gap-3"><Dark name={meName} size={88} /><p className="text-[15px] text-[#8E8E8E]">{camNote ?? (cam ? "Starting camera…" : "Camera is off")}</p></div>}
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-3">
              <button type="button" onClick={() => setMic(!mic)} aria-pressed={!mic} aria-label={mic ? "Mute" : "Unmute"} className={`${btn} ${mic ? "bg-black/55 hover:bg-black/70" : "bg-white text-[#161616]"}`}>{mic ? <Mic size={20} strokeWidth={1.7} /> : <MicOff size={20} strokeWidth={1.7} />}</button>
              <button type="button" onClick={() => setCam(!cam)} aria-pressed={!cam} aria-label={cam ? "Turn camera off" : "Turn camera on"} className={`${btn} ${cam ? "bg-black/55 hover:bg-black/70" : "bg-white text-[#161616]"}`}>{cam ? <Video size={20} strokeWidth={1.7} /> : <VideoOff size={20} strokeWidth={1.7} />}</button>
            </div>
          </div>
          <p className="mt-3 text-[14px] text-[#7E7E7E]">Your camera and microphone stay on this device until you join.</p>
        </div>

        <div className="flex flex-col">
          <KindTag kind={d.kind} />
          <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-tight">{d.title}</h1>
          <p className="mt-2 text-[16px] text-[#9A9A9A]" suppressHydrationWarning>{dayLabel(d.startAt)}, {clock(d.startAt)} · {d.durationMin} min{d.phase === "upcoming" ? ` · ${startsIn(d.startAt)}` : ""}</p>
          {d.agenda && <p className="mt-4 text-[16.5px] leading-7 text-[#C4C4C4]">{d.agenda}</p>}
          {d.task && <div className="mt-5 rounded-xl border border-white/10 px-4 py-3.5"><p className="mb-1 text-[13.5px] text-[#8E8E8E]">Task under review</p><p className="text-[16px]"><span className="font-mono text-[#8E8E8E]">{d.task.key}</span> {d.task.title}</p></div>}
          <div className="mt-6"><p className="mb-2.5 text-[14px] text-[#8E8E8E]">Invited · {d.members.length}</p>
            <ul className="space-y-2">{d.members.map((p) => <li key={p.id} className="flex items-center gap-3"><Dark name={p.name} size={32} /><span className="min-w-0 flex-1 truncate text-[16px]">{p.name}</span><span className="text-[14px] text-[#8E8E8E]">{p.isHost ? "Host" : p.joined ? "Joined" : ""}</span></li>)}</ul></div>
          {err && <p role="alert" className="mt-5 text-[15.5px] text-[#E6A08A]">{err}</p>}
          <button type="button" onClick={join} disabled={joining || d.phase === "upcoming"} className="mt-7 h-14 rounded-xl bg-white text-[17px] font-semibold text-[#161616] hover:opacity-90 disabled:opacity-50">
            {joining ? "Joining…" : d.phase === "upcoming" ? "Opens 10 minutes before the start" : "Join now"}
          </button>
        </div>
      </div>
    </div></Screen>
  );
}