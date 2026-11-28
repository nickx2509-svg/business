"use client";
import { useEffect, useState } from "react";
import { Ghost, Primary, ink, muted } from "./ui";
import Reveal from "./Reveal";
import { useScrollY } from "./useScrollY";

const SHEETS = [
  { l: "6%", t: 70, label: "Safety check", c: "#EBCDBB" }, { l: "17%", t: 250, label: "Invoice proof", c: "#C9CAD9" }, { l: "4%", t: 450, label: "Site audit", c: "#BFD4C6" },
  { l: "21%", t: 560, label: "Night shift", c: "#D9D2B8" }, { l: "86%", t: 90, label: "Weekly report", c: "#C9CAD9" }, { l: "76%", t: 290, label: "Approval", c: "#EBCDBB" },
  { l: "89%", t: 470, label: "Vendor review", c: "#BFD4C6" }, { l: "72%", t: 580, label: "Generator log", c: "#D9D2B8" },
];

export default function PaperHero() {
  const y = useScrollY();
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const p = calm ? 0 : Math.min(1, y / 560);

  return (
    <section className="relative h-[780px] overflow-hidden px-5 pt-44 md:px-10 md:pt-56">
      {SHEETS.map((s, i) => (
        <div key={s.label} aria-hidden="true" className="absolute hidden md:block" style={{ left: s.l, top: s.t, transform: `translate3d(${-p * (300 + i * 130)}px, ${-p * (40 + i * 14)}px, 0) rotate(${-p * (16 + i * 6)}deg)`, opacity: Math.max(0, 1 - p * 1.12), willChange: "transform" }}>
          <div className="sheet h-[104px] w-[104px] rounded-2xl shadow-[0_14px_30px_-18px_rgba(0,0,0,.6)]" style={{ backgroundColor: s.c }} />
          <p className={`mt-2.5 text-[14px] font-medium ${muted}`}>{s.label}</p>
        </div>
      ))}
      <div className="relative mx-auto max-w-[980px] text-center">
        <Reveal><p className="text-[17px] font-semibold text-[#459FF1]">The workforce operating system</p></Reveal>
        <Reveal delay={80}><h1 className={`mk-serif mt-5 text-[50px] leading-[1.02] sm:text-[76px] md:text-[104px] ${ink}`}>Work that proves itself</h1></Reveal>
        <Reveal delay={160}><p className={`mk-long mx-auto mt-8 max-w-[720px] text-[23px] leading-9 ${muted}`}>Assign the task. Your team shows the proof. A manager approves it. <u className="decoration-[#459FF1] decoration-2 underline-offset-[6px]">Nothing is done until a person has checked.</u></p></Reveal>
        <Reveal delay={240}><div className="mt-11 flex flex-wrap justify-center gap-4"><Primary>Try ARGUS</Primary><Ghost href="#roles">Watch the day unfold</Ghost></div></Reveal>
      </div>
    </section>
  );
}