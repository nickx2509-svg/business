"use client";

import { useState } from "react";
import Reveal from "./Reveal";
import { Section, Title, ink, muted } from "./ui";
import { useInView } from "./useInView";

const BLUE = "#459FF1";
const DEPTS = [
  { n: "Operations", c: "#459FF1", teams: [{ n: "Night shift", p: 9 }, { n: "Dispatch", p: 7 }] },
  { n: "Facilities", c: "#C98D51", teams: [{ n: "Maintenance", p: 12 }, { n: "Safety", p: 5 }] },
  { n: "Finance", c: "#8A8D91", teams: [{ n: "Payables", p: 6 }] },
  { n: "People", c: "#DE6E78", teams: [{ n: "Hiring", p: 4 }, { n: "Training", p: 5 }] },
];

/* Coordinates inside a 1000 x 520 drawing */
const DX = [125, 375, 625, 875];

export default function OrganizationSection() {
  const { ref, seen } = useInView<HTMLDivElement>(0.25);
  const [hov, setHov] = useState<number | null>(null);
  const on = (i: number) => hov === null || hov === i;

  return (
    <Section id="organization" soft>
      <Title label="Organization" title="Model the company the way it really works." text="Departments hold teams, teams hold people, and projects pull tasks from the teams that do the work. Gaps show up before they become problems." />

      <div ref={ref} className="overflow-x-auto rounded-3xl border border-[#E3E5E8] bg-white p-4 dark:border-white/15 dark:bg-[#141414] md:p-8">
        <svg viewBox="0 0 1000 520" className="mx-auto min-w-[760px]" role="img" aria-label="Illustration of a company with departments, teams and people">
          <g className={seen ? "a-pop" : "opacity-0"}>
            <rect x="400" y="14" width="200" height="54" rx="14" className="fill-[#2A2A2A] dark:fill-white" />
            <text x="500" y="48" textAnchor="middle" fontSize="20" fontWeight="700" className="fill-white dark:fill-[#2A2A2A]" style={{ fontFamily: "Georgia, serif" }}>Your company</text>
          </g>

          {DEPTS.map((d, i) => (
            <g key={d.n} style={{ opacity: on(i) ? 1 : 0.2, transition: "opacity .3s" }} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} tabIndex={0} onFocus={() => setHov(i)} onBlur={() => setHov(null)}>
              <path d={`M500 68 C500 120 ${DX[i]} 100 ${DX[i]} 150`} fill="none" stroke={hov === i ? BLUE : "#8A8D91"} strokeWidth={hov === i ? 2.4 : 1.6} className={seen ? "draw" : ""} style={{ ["--len" as string]: 200, ["--d" as string]: `${200 + i * 120}ms`, strokeDasharray: 200, strokeDashoffset: seen ? undefined : 200 }} />
              <rect x={DX[i] - 90} y="150" width="180" height="50" rx="12" fill="none" stroke={d.c} strokeWidth="2" />
              <text x={DX[i]} y="182" textAnchor="middle" fontSize="18" fontWeight="700" className="fill-[#2A2A2A] dark:fill-white" style={{ fontFamily: "Georgia, serif" }}>{d.n}</text>

              {d.teams.map((t, k) => {
                const tx = DX[i] + (k - (d.teams.length - 1) / 2) * 110;
                return (
                  <g key={t.n}>
                    <path d={`M${DX[i]} 200 C${DX[i]} 235 ${tx} 225 ${tx} 262`} fill="none" stroke="#8A8D91" strokeWidth="1.4" className={seen ? "draw" : ""} style={{ ["--len" as string]: 90, ["--d" as string]: `${600 + i * 120 + k * 100}ms`, strokeDasharray: 90, strokeDashoffset: seen ? undefined : 90 }} />
                    <rect x={tx - 50} y="262" width="100" height="40" rx="10" className="fill-[#F0F1F3] dark:fill-white/10" />
                    <text x={tx} y="287" textAnchor="middle" fontSize="14" fontWeight="600" className="fill-[#2A2A2A] dark:fill-white">{t.n}</text>
                    {Array.from({ length: Math.min(t.p, 8) }).map((_, p) => (
                      <circle key={p} cx={tx - 36 + (p % 4) * 24} cy={330 + Math.floor(p / 4) * 22} r="7" fill={d.c} className={seen ? "a-pop" : "opacity-0"} style={{ animationDelay: `${1000 + i * 150 + p * 50}ms` }} />
                    ))}
                    <text x={tx} y="388" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#8A8D91">{t.p} people</text>
                  </g>
                );
              })}
            </g>
          ))}

          {/* the project row: tasks drawn from teams */}
          <g className={seen ? "a-rise" : "opacity-0"} style={{ animationDelay: "1600ms" }}>
            <text x="20" y="438" fontSize="14" fontWeight="700" className="fill-[#2A2A2A] dark:fill-white">Project: Warehouse move</text>
            <text x="980" y="438" textAnchor="end" fontSize="14" fontWeight="700" fill={BLUE}>58% done</text>
            {[["Maintenance", 34, "#C98D51"], ["Night shift", 24, "#459FF1"], ["Dispatch", 14, "#459FF1"], ["Open", 28, "#E3E5E8"]].reduce<{ els: React.ReactNode[]; x: number }>((a, [n, w, c]) => {
              const wd = (Number(w) / 100) * 960;
              a.els.push(<g key={String(n)}><rect x={20 + a.x} y="450" width={wd - 3} height="16" rx="8" fill={String(c)} /><text x={20 + a.x + 8} y="490" fontSize="12.5" fontWeight="600" fill="#8A8D91">{n}</text></g>);
              a.x += wd; return a;
            }, { els: [], x: 0 }).els}
          </g>
        </svg>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[["Departments and heads", "Every department has a head. Home lists any without one, so nothing is left unowned."], ["Teams and leads", "Teams group people around work. A task can belong to a team, and only its members can be assigned."], ["Projects from real tasks", "Progress is counted from tasks, never typed in. A project shows which teams carry the work."]].map(([h, p], i) => (
          <Reveal key={h} delay={i * 90}><div className="border-t border-[#C8CACD] pt-5 dark:border-white/20"><h3 className={`mk-serif text-[24px] ${ink}`}>{h}</h3><p className={`mk-long mt-2 text-[17.5px] leading-8 ${muted}`}>{p}</p></div></Reveal>
        ))}
      </div>
      <p className={`mt-6 text-[13px] ${muted}`}>Illustration with sample content. Hover a department to follow its branch.</p>
    </Section>
  );
}