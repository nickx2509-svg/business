import { Megaphone, MessageSquare, Video } from "lucide-react";
import Reveal from "../Reveal";

export default function Comms() {
  return (
    <section className="px-5 py-28 md:px-8">
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-2">
        <Reveal from="left">
          <p className="text-[17px] font-semibold text-[#B66FD9]">Talk where the work is</p>
          <h2 className="mt-3 text-[40px] font-bold leading-tight tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] md:text-[54px]">Messages and meetings that know about your tasks.</h2>
          <p className="mt-6 text-[20px] leading-9 text-[#2A2A2A]/75 dark:text-[#F1EFEA]/70">Chat with a person or a group, announce something to the whole company and see who has acknowledged it. Start a call straight from a task, review the proof on screen and approve it together.</p>
        </Reveal>
        <Reveal from="right" className="space-y-4">
          {[
            { I: Megaphone, c: "#EBA35B", t: "Holiday schedule published", s: "Broadcast to Everyone · 41 of 48 acknowledged" },
            { I: MessageSquare, c: "#459FF1", t: "Rahul: photos are uploaded", s: "Direct message · just now" },
            { I: Video, c: "#94DD5F", t: "Verify: Monthly safety check", s: "Review call · proof on screen" },
          ].map((x) => (
            <div key={x.t} style={{ "--accent": x.c } as React.CSSProperties} className="card-hover flex items-center gap-5 rounded-2xl bg-white p-6 dark:bg-[#1F1E1D]">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl" style={{ background: `${x.c}26`, color: x.c }}><x.I size={26} strokeWidth={1.6} /></span>
              <div><p className="text-[19px] font-semibold text-[#2A2A2A] dark:text-[#F1EFEA]">{x.t}</p><p className="mt-0.5 text-[16px] text-[#6A6862]">{x.s}</p></div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}