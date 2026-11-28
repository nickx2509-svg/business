"use client";
import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import AppWindow from "./AppWindow";
import { ROLES } from "./roleData";
import { ink, muted } from "./ui";

const HOURS = ["8 AM", "10 AM", "12 PM", "2 PM", "4 PM"];

export default function RoleStory() {
  const [ri, setRi] = useState(0);
  const [p, setP] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const role = ROLES[ri];
  const si = Math.min(role.steps.length - 1, Math.floor(p * role.steps.length));
  const step = role.steps[si];

  useEffect(() => {
    const f = () => {
      const el = box.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(Math.min(0.999, Math.max(0, total > 0 ? -r.top / total : 0)));
    };
    f();
    window.addEventListener("scroll", f, { passive: true }); window.addEventListener("resize", f);
    return () => { window.removeEventListener("scroll", f); window.removeEventListener("resize", f); };
  }, []);

  const activeHour = Math.round((si / (role.steps.length - 1 || 1)) * (HOURS.length - 1));

  return (
    <section id="roles" className="scroll-mt-24 px-5 pt-28 md:px-10">
      <div className="mx-auto max-w-[1180px]">
        <Reveal className="mx-auto max-w-[760px] text-center">
          <h2 className={`mk-serif text-[42px] leading-[1.05] md:text-[64px] ${ink}`}>Put ARGUS to work</h2>
          <p className={`mk-long mt-5 text-[21px] leading-9 ${muted}`}>One day, seen through each role. Scroll to move the clock.</p>
        </Reveal>

        <div role="tablist" aria-label="Role" className="mx-auto mt-12 grid max-w-[980px] gap-2 sm:grid-cols-4">
          {ROLES.map((r, i) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={i === ri}
              onClick={() => setRi(i)}
              className={`rounded-xl p-4 text-left transition-colors ${ink} ${
                i === ri
                  ? "bg-[#F5F6F7] dark:bg-white/10"
                  : "hover:bg-[#F5F6F7] dark:hover:bg-white/10"
              }`}
            >
              <span className="block text-[17px] font-bold">{r.label}</span>
              <span className={`mt-1 block text-[14px] font-medium leading-5 ${muted}`}>{r.line}</span>
            </button>
          ))}
        </div>

        <div ref={box} className="relative mt-6 h-[300vh]">
          <div className="sticky top-24 grid min-h-[560px] items-center gap-8 py-8 md:grid-cols-[90px_minmax(0,330px)_1fr] md:gap-10">
            <ol className="hidden md:block" aria-label="Time of day">
              {HOURS.map((h, i) => (
                <li key={h} className={`flex items-center gap-3 py-[15px] text-[13px] font-semibold transition-colors ${i === activeHour ? ink : muted}`}>
                  <i className={`h-px transition-all duration-300 ${i === activeHour ? "w-6 bg-[#459FF1]" : "w-3 bg-[#C8CACD]"}`} />{h}
                </li>
              ))}
            </ol>
            <div key={`${role.id}-${si}`} className="rv in">
              <span className="inline-block rounded-md border border-[#E3E5E8] px-2.5 py-1 text-[13px] font-semibold text-[#459FF1] dark:border-white/15">{step.time} · {role.label}</span>
              <h3 className={`mk-serif mt-4 text-[32px] leading-[1.1] md:text-[38px] ${ink}`}>{step.title}</h3>
              <p className={`mk-long mt-4 text-[18.5px] leading-8 ${muted}`}>{step.body}</p>
            </div>
            <AppWindow step={step} sheet={role.sheet} />
          </div>
        </div>
      </div>
    </section>
  );
}