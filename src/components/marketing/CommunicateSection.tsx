"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Megaphone, MessageSquare, Mic, MicOff, Video } from "lucide-react";
import Reveal from "./Reveal";
import { Section, Title, ink, muted } from "./ui";
import { useInView } from "./useInView";

const BLUE = "#459FF1";
const TABS = [
  { id: "messages", label: "Messages", I: MessageSquare, h: "Chat where the work is.", p: "Direct messages and groups visible only to their members. Turn any message into a task without leaving the conversation." },
  { id: "broadcast", label: "Broadcasts", I: Megaphone, h: "Reach everyone, and know they saw it.", p: "Send to the company, a department or a team, and ask each person to acknowledge. You see exactly who has." },
  { id: "meetings", label: "Meetings", I: Video, h: "Review the proof on the call.", p: "Start a review from a task. The evidence sits beside the video, and the decision uses the same approval rules." },
] as const;
type Tab = (typeof TABS)[number]["id"];

const Frame = ({ children, label }: { children: React.ReactNode; label: string }) => (
  <div className="relative overflow-hidden rounded-3xl border border-[#E3E5E8] bg-white p-6 shadow-[0_30px_70px_-40px_rgba(0,0,0,.5)] dark:border-white/15 dark:bg-[#1B1B1B] md:p-8" role="img" aria-label={label}>{children}</div>
);

function Messages() {
  const lines = [
    { me: false, who: "Rahul", t: "Photos are uploaded for the generator check." },
    { me: true, who: "You", t: "Looks clear. Approving now." },
    { me: false, who: "Priya", t: "Can someone cover the night shift?" },
  ];
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); const t = setInterval(() => setN((v) => (v >= 6 ? v : v + 1)), 900); return () => clearInterval(t); }, []);
  return (
    <Frame label="Illustration of a chat conversation">
      <div className="mb-5 flex items-center gap-3 border-b border-[#E3E5E8] pb-4 dark:border-white/10">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0F1F3] text-[15px] font-bold text-[#2A2A2A] dark:bg-white/10 dark:text-white">R</span>
        <div><p className={`text-[16px] font-bold ${ink}`}>Rahul</p><p className="flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: BLUE }}><i className="a-pulse h-2 w-2 rounded-full" style={{ background: BLUE }} />Active now</p></div>
      </div>
      <ul className="min-h-[250px] space-y-3">
        {lines.map((l, i) => n > i && (
          <li key={i} className={`a-rise flex ${l.me ? "justify-end" : ""}`}>
            <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[15px] ${l.me ? "bg-[#2A2A2A] text-white dark:bg-white dark:text-[#2A2A2A]" : "bg-[#F0F1F3] text-[#2A2A2A] dark:bg-white/10 dark:text-white"}`}>
              {!l.me && <span className="mb-0.5 block text-[12px] font-semibold opacity-60">{l.who}</span>}{l.t}
              {i === 1 && n > 3 && <span className="a-pop ml-2 inline-block rounded-full bg-[#459FF1]/20 px-2 py-0.5 text-[13px]">✅ 1</span>}
            </div>
          </li>
        ))}
        {n > 4 && <li className="a-pop flex justify-center"><span className="flex items-center gap-2 rounded-full border border-[#459FF1] px-4 py-1.5 text-[13.5px] font-semibold" style={{ color: BLUE }}><BadgeCheck size={16} />Task created from message: Cover night shift</span></li>}
      </ul>
    </Frame>
  );
}

function Broadcast() {
  const { ref, seen } = useInView<HTMLDivElement>(0.2);
  const [ack, setAck] = useState(0);
  useEffect(() => { if (!seen) return; setAck(0); const t = setInterval(() => setAck((v) => (v >= 48 ? 48 : v + 3)), 140); return () => clearInterval(t); }, [seen]);
  const nodes = [{ l: "Operations", n: 14 }, { l: "Facilities", n: 12 }, { l: "Night shift", n: 9 }, { l: "Front office", n: 13 }];
  return (
    <Frame label="Illustration of a broadcast reaching teams and tracking acknowledgments">
      <div ref={ref}>
        <div className="mx-auto flex w-fit items-center gap-3 rounded-2xl bg-[#2A2A2A] px-5 py-3 text-white dark:bg-white dark:text-[#2A2A2A]"><Megaphone size={20} /><span className="text-[15px] font-bold">Holiday schedule published</span></div>
        <svg viewBox="0 0 400 70" className="mx-auto h-[70px] w-full max-w-[560px]" aria-hidden="true">
          {[50, 150, 250, 350].map((x, i) => <path key={x} d={`M200 0 C200 35 ${x} 30 ${x} 68`} fill="none" stroke="#459FF1" strokeWidth="2" className={seen ? "draw" : ""} style={{ ["--len" as string]: 120, ["--d" as string]: `${i * 120}ms`, strokeDasharray: 120, strokeDashoffset: seen ? undefined : 120 }} />)}
        </svg>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {nodes.map((x, i) => {
            const done = ack >= 12 * (i + 1) - 6;
            return (
              <div key={x.l} className="rounded-xl border border-[#E3E5E8] p-4 text-center transition-colors dark:border-white/15" style={done ? { borderColor: BLUE } : undefined}>
                <p className={`text-[15px] font-bold ${ink}`}>{x.l}</p><p className={`mt-0.5 text-[13px] font-medium ${muted}`}>{x.n} people</p>
                <p className="mt-2 text-[13px] font-bold" style={{ color: done ? BLUE : "#8A8D91" }}>{done ? "Acknowledged" : "Waiting"}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-6">
          <div className="flex items-baseline justify-between"><span className={`text-[14px] font-semibold ${muted}`}>Acknowledged</span><span className={`tabular text-[20px] font-bold ${ink}`}>{ack} of 48</span></div>
          <span className="mt-2 block h-2 overflow-hidden rounded-full bg-[#E3E5E8] dark:bg-white/10"><span className="block h-full rounded-full transition-[width] duration-300" style={{ width: `${(ack / 48) * 100}%`, background: BLUE }} /></span>
        </div>
      </div>
    </Frame>
  );
}

function Meetings() {
  const people = ["Asha", "Rahul", "Priya", "You"];
  const [speak, setSpeak] = useState(0);
  const [verified, setVerified] = useState(false);
  useEffect(() => { setVerified(false); const a = setInterval(() => setSpeak((v) => (v + 1) % 4), 1600); const b = setTimeout(() => setVerified(true), 6500); return () => { clearInterval(a); clearTimeout(b); }; }, []);
  return (
    <Frame label="Illustration of a review call with proof beside the video">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="grid grid-cols-2 gap-3">
          {people.map((p, i) => (
            <div key={p} className={`relative flex aspect-video items-center justify-center rounded-xl bg-[#F0F1F3] dark:bg-white/10 ${speak === i ? "a-ring" : ""}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[17px] font-bold text-[#2A2A2A] dark:bg-white/15 dark:text-white">{p[0]}</span>
              <span className={`absolute bottom-2 left-2 flex items-center gap-1 text-[12px] font-semibold ${ink}`}>{speak === i ? <Mic size={12} style={{ color: BLUE }} /> : <MicOff size={12} className="opacity-50" />}{p}</span>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-[#E3E5E8] p-4 dark:border-white/15">
          <p className={`text-[12.5px] font-semibold uppercase tracking-[0.08em] ${muted}`}>Task under review</p>
          <p className={`mt-1 text-[16px] font-bold ${ink}`}>Monthly safety check</p>
          <div className="mt-3 grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <span key={i} className="sheet aspect-square rounded-lg bg-[#EBCDBB]" />)}</div>
          <p className={`mt-2 text-[12.5px] font-medium ${muted}`}>3 proof photos</p>
          <div className="mt-4 flex gap-2">
            <span className={`flex-1 rounded-lg py-2 text-center text-[14px] font-bold transition-colors ${verified ? "text-white" : "bg-[#2A2A2A] text-white dark:bg-white dark:text-[#2A2A2A]"}`} style={verified ? { background: BLUE } : undefined}>{verified ? "Approved" : "Approve"}</span>
            <span className={`flex-1 rounded-lg border border-[#C8CACD] py-2 text-center text-[14px] font-bold dark:border-white/25 ${ink}`}>Rework</span>
          </div>
        </div>
      </div>
    </Frame>
  );
}

export default function CommunicateSection() {
  const [tab, setTab] = useState<Tab>("messages");
  const cur = TABS.find((t) => t.id === tab)!;
  return (
    <Section id="communicate">
      <Title label="Communicate" title="Talk where the work happens." text="Messages, announcements and calls are tied to the tasks they are about, so nothing is lost between chat and work." />
      <div role="tablist" aria-label="Communication features" className="mb-10 grid gap-2 sm:grid-cols-3">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-3 rounded-xl px-5 py-4 text-left text-[18px] font-bold transition-colors ${tab === t.id ? "bg-[#2A2A2A] text-white dark:bg-white dark:text-[#2A2A2A]" : `hover:bg-[#F5F6F7] dark:hover:bg-white/10 ${ink}`}`}><t.I size={20} />{t.label}</button>
        ))}
      </div>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Reveal key={tab}><h3 className={`mk-serif text-[34px] leading-[1.1] md:text-[44px] ${ink}`}>{cur.h}</h3><p className={`mk-long mt-5 text-[19px] leading-8 ${muted}`}>{cur.p}</p></Reveal>
        <div key={`s-${tab}`}>{tab === "messages" ? <Messages /> : tab === "broadcast" ? <Broadcast /> : <Meetings />}</div>
      </div>
      <p className={`mt-6 text-[13px] ${muted}`}>Illustration with sample content.</p>
    </Section>
  );
}