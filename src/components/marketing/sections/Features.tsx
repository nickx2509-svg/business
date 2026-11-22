import { Building2, FileCheck2, FolderKanban, Gauge, MessageSquare, Video } from "lucide-react";
import Reveal from "../Reveal";

const F = [
  { t: "Tasks with real proof", d: "Photos, PDFs, Word and Excel files, audio and notes. Work material goes in, proof comes out, all private.", c: "#459FF1", I: FileCheck2 },
  { t: "Projects that stay honest", d: "Progress is counted from real tasks, never typed in. Health turns amber the moment work falls behind the calendar.", c: "#94DD5F", I: FolderKanban },
  { t: "Teams and departments", d: "Model how your company really works. Leads, heads, gaps and workloads are visible at a glance.", c: "#EBA35B", I: Building2 },
  { t: "Messenger with broadcasts", d: "Direct messages, groups and company-wide announcements that track who has read and acknowledged them.", c: "#B66FD9", I: MessageSquare },
  { t: "Meetings tied to work", d: "Start a review call from a task and verify the proof together, then turn action items into tasks.", c: "#459FF1", I: Video },
  { t: "Reports you can hand over", d: "Excel, PDF, Word and CSV exports with the filters you choose. Every export is logged.", c: "#EBA35B", I: Gauge },
];

export default function Features() {
  return (
    <section id="features" className="scroll-mt-24 bg-[#F4F2EE] px-5 py-28 dark:bg-[#1A1918] md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="max-w-[760px]">
          <p className="text-[17px] font-semibold text-[#459FF1]">Everything in one place</p>
          <h2 className="mt-3 text-[40px] font-bold leading-tight tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] md:text-[56px]">One system instead of five tools.</h2>
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {F.map((f, i) => (
            <Reveal key={f.t} delay={(i % 3) * 100}>
              <article style={{ "--accent": f.c } as React.CSSProperties} className="card-hover group h-full rounded-3xl bg-white p-8 dark:bg-[#1F1E1D]">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" style={{ background: `${f.c}26`, color: f.c }}><f.I size={28} strokeWidth={1.6} /></span>
                <h3 className="mt-6 text-[25px] font-bold leading-snug text-[#2A2A2A] dark:text-[#F1EFEA]">{f.t}</h3>
                <p className="mt-3 text-[17.5px] leading-8 text-[#2A2A2A]/75 dark:text-[#F1EFEA]/70">{f.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}