import { ClipboardList, Camera, ShieldCheck, LineChart } from "lucide-react";
import Reveal from "../Reveal";

const STEPS = [
  { n: "01", t: "Assign", d: "A manager creates a task, attaches drawings or photos, and picks the right person with a smart suggestion of who is free.", c: "#459FF1", I: ClipboardList },
  { n: "02", t: "Prove", d: "The person does the work and uploads evidence: photos, PDFs, documents or a note. Proof locks the moment it is submitted.", c: "#EBA35B", I: Camera },
  { n: "03", t: "Verify", d: "A manager checks the proof and confirms it, or sends it back with a written reason. Nobody verifies their own task.", c: "#B66FD9", I: ShieldCheck },
  { n: "04", t: "Improve", d: "See how fast work is verified, what passes first time, and where it gets stuck, then fix the bottleneck.", c: "#94DD5F", I: LineChart },
];

export default function Loop() {
  return (
    <section id="loop" className="scroll-mt-24 px-5 py-28 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="mx-auto max-w-[800px] text-center">
          <p className="text-[17px] font-semibold text-[#B66FD9]">The ARGUS loop</p>
          <h2 className="mt-3 text-[40px] font-bold leading-tight tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] md:text-[58px]">Done means proven.</h2>
          <p className="mt-5 text-[20px] leading-8 text-[#2A2A2A]/75 dark:text-[#F1EFEA]/70">Most tools let anyone tick a box. ARGUS asks for evidence and keeps a permanent record of who did what and who approved it.</p>
        </Reveal>

        <ol className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 110} className="relative">
              <div style={{ "--accent": s.c } as React.CSSProperties} className="card-hover h-full rounded-3xl bg-[var(--card,#fff)] p-7 dark:bg-[#1F1E1D]">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: `${s.c}26`, color: s.c }}><s.I size={28} strokeWidth={1.6} /></span>
                <p className="mt-6 font-mono text-[15px] font-semibold" style={{ color: s.c }}>{s.n}</p>
                <h3 className="mt-1 text-[28px] font-bold text-[#2A2A2A] dark:text-[#F1EFEA]">{s.t}</h3>
                <p className="mt-3 text-[17.5px] leading-8 text-[#2A2A2A]/75 dark:text-[#F1EFEA]/70">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}