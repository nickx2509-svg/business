"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Reveal from "../Reveal";

const R = [
  { id: "admin", label: "Admin", c: "#B66FD9", t: "See the whole company", pts: ["Company-wide numbers and a weekly pulse", "Set up departments, teams and roles", "Seats, plan and audit trail", "Broadcast to everyone, with acknowledgment"] },
  { id: "manager", label: "Manager", c: "#EBA35B", t: "Lead your team with clarity", pts: ["A verification queue with one-click Verify", "Spot tasks stuck waiting for review", "Your team’s workload at a glance", "Start a review call from any task"] },
  { id: "employee", label: "Employee", c: "#94DD5F", t: "Know exactly what to do next", pts: ["A Focus Now list ordered by what matters", "Add proof from your phone or desktop", "See why a task was sent back", "Message your team without leaving work"] },
];

export default function Roles() {
  const [i, setI] = useState(0);
  const r = R[i];
  return (
    <section id="roles" className="scroll-mt-24 px-5 py-28 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="mx-auto max-w-[760px] text-center">
          <p className="text-[17px] font-semibold text-[#EBA35B]">Built for every role</p>
          <h2 className="mt-3 text-[40px] font-bold leading-tight tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] md:text-[56px]">Everyone sees what they need.</h2>
        </Reveal>

        <Reveal className="mt-12">
          <div role="tablist" aria-label="Roles" className="mx-auto flex w-fit gap-1 rounded-full border border-[#C8CACD] bg-white p-1.5 dark:border-white/15 dark:bg-[#1F1E1D]">
            {R.map((x, k) => (
              <button key={x.id} type="button" role="tab" aria-selected={i === k} onClick={() => setI(k)} className="rounded-full px-6 py-3 text-[17px] font-semibold transition-all" style={i === k ? { background: x.c, color: "#2A2A2A" } : undefined}>
                <span className={i === k ? "" : "text-[#2A2A2A] dark:text-[#F1EFEA]"}>{x.label}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div key={r.id} className="mx-auto mt-10 grid max-w-[1050px] items-center gap-8 rounded-[32px] border-2 bg-white p-8 transition-colors dark:bg-[#1F1E1D] md:grid-cols-2 md:p-12" style={{ borderColor: r.c }}>
          <div>
            <h3 className="text-[34px] font-bold leading-tight text-[#2A2A2A] dark:text-[#F1EFEA]">{r.t}</h3>
            <ul className="mt-6 space-y-4">
              {r.pts.map((p) => <li key={p} className="flex gap-3 text-[18.5px] leading-8 text-[#2A2A2A]/85 dark:text-[#F1EFEA]/80"><span className="mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: r.c }}><Check size={14} strokeWidth={3} className="text-[#2A2A2A]" /></span>{p}</li>)}
            </ul>
          </div>
          <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-3xl" style={{ background: `${r.c}1F` }}>
            <span className="glow h-56 w-56" style={{ background: r.c }} />
            <p className="relative text-[96px] font-bold leading-none" style={{ color: r.c }}>{r.label[0]}</p>
          </div>
        </div>
      </div>
    </section>
  );
}