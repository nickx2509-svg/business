"use client";
import { useState } from "react";
import AppWindow from "./AppWindow";
import { ROLES } from "./roleData";
import { ink, muted } from "./ui";

export default function RoleFinder() {
  const [ri, setRi] = useState(2);
  const [ti, setTi] = useState(0);
  const role = ROLES[ri];
  const step = role.steps[Math.min(ti, role.steps.length - 1)];
  const underline = "underline decoration-[#459FF1] decoration-2 underline-offset-[8px]";

  return (
    <section className="px-5 py-28 md:px-10">
      <div className="mx-auto max-w-[1180px]">
        <h2 className={`mk-serif mx-auto max-w-[900px] text-center text-[32px] leading-[1.25] md:text-[46px] ${ink}`}>I&rsquo;m a <span className={underline}>{role.label}</span> and I need to <span className={underline}>{step.title.toLowerCase()}</span>.</h2>
        <div className="mt-16 grid items-start gap-10 md:grid-cols-[170px_1fr_300px]">
          <div>
            <p className={`mk-serif mb-4 text-[24px] ${ink}`}>Role</p>
            <ul>{ROLES.map((r, i) => <li key={r.id}><button type="button" onClick={() => { setRi(i); setTi(0); }} className={`flex items-center gap-3 py-2 text-[17px] transition-colors ${i === ri ? ink : `${muted} hover:text-[#2A2A2A] dark:hover:text-white`}`}><i className={`h-px transition-all ${i === ri ? "w-6 bg-[#459FF1]" : "w-3 bg-[#C8CACD]"}`} />{r.label}</button></li>)}</ul>
          </div>
          <AppWindow key={`${ri}-${ti}`} step={step} sheet={role.sheet} />
          <div>
            <p className={`mk-serif mb-4 text-[24px] ${ink}`}>Task</p>
            <ul>{role.steps.map((s, i) => <li key={s.title}><button type="button" onClick={() => setTi(i)} className={`block py-2 text-left text-[17px] leading-6 transition-colors ${i === ti ? ink : `${muted} hover:text-[#2A2A2A] dark:hover:text-white`}`}>{s.title}</button></li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}