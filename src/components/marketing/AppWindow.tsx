"use client";
import { useEffect, useState } from "react";
import { TONE, type Step } from "./roleData";

/* A light "screen" on a coloured sheet. It stays light in both themes, like a photo of the product. */
export default function AppWindow({ step, sheet }: { step: Step; sheet: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(step.prompt.length); return; }
    const t = setInterval(() => setN((v) => { if (v >= step.prompt.length) { clearInterval(t); return v; } return v + 1; }), 24);
    return () => clearInterval(t);
  }, [step.prompt]);
  const done = n >= step.prompt.length;

  return (
    <div className="relative mx-auto w-full max-w-[600px]">
      <span aria-hidden="true" className="absolute inset-x-6 -top-4 h-full rounded-2xl opacity-60" style={{ background: "#C9CAD9" }} />
      <span aria-hidden="true" className="absolute inset-x-3 -top-2 h-full rounded-2xl opacity-80" style={{ background: "#BFD4C6" }} />
      <div className="sheet relative flex aspect-[5/4] items-center justify-center rounded-2xl p-6" style={{ backgroundColor: sheet }}>
        <div className="w-full max-w-[400px] rounded-2xl bg-white p-4 text-[#2A2A2A] shadow-[0_24px_50px_-24px_rgba(0,0,0,.55)]">
          <p className="min-h-[52px] text-[15.5px] font-medium leading-6">{step.prompt.slice(0, n)}{!done && <span className="caret" />}</p>
          <div className="mt-2 flex items-center justify-between border-t border-[#E3E5E8] pt-3 text-[12.5px] text-[#6B675F]"><span>Ask ARGUS</span><span className="rounded-full bg-[#2A2A2A] px-3 py-1 text-white">Send</span></div>
          <ul className="mt-3 space-y-2">
            {step.rows.map((r, i) => (
              <li key={r.t} className="flex items-center gap-3 rounded-lg bg-[#F5F6F7] px-3 py-2.5 text-[14px]" style={{ opacity: done ? 1 : 0, transform: done ? "none" : "translateY(8px)", transition: `all .45s ease ${i * 140}ms` }}>
                <span className="min-w-0 flex-1 truncate font-semibold">{r.t}</span>
                <span className="rounded-md px-2 py-0.5 text-[12px] font-semibold" style={{ background: `${TONE[r.c]}1F`, color: TONE[r.c] }}>{r.tag}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}