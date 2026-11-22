"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import Reveal from "../Reveal";

const Q = [
  { q: "What does “verified” actually mean?", a: "A manager or admin who is not the assignee looked at the proof you submitted and confirmed it. Tasks you assign to yourself skip this step." },
  { q: "Can an admin read private messages?", a: "No. Direct messages and groups are visible only to their members, including to admins." },
  { q: "What kinds of proof can people upload?", a: "Photos, PDFs, Word, Excel and PowerPoint files, audio, and written notes, up to 10 MB each. Files are private." },
  { q: "Do I need a video tool as well?", a: "ARGUS includes meetings tied to tasks, including a review call where you can verify proof together." },
  { q: "Can I export my data?", a: "Yes. Reports export to Excel, PDF, Word and CSV, and each export is recorded." },
  { q: "How many people can I add on the free plan?", a: "Up to 3 people with 1 manager. Upgrade when you need more." },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-24 bg-[#F4F2EE] px-5 py-28 dark:bg-[#1A1918] md:px-8">
      <div className="mx-auto max-w-[860px]">
        <Reveal className="text-center">
          <p className="text-[17px] font-semibold text-[#459FF1]">Questions</p>
          <h2 className="mt-3 text-[40px] font-bold leading-tight tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] md:text-[54px]">Good to know.</h2>
        </Reveal>
        <ul className="mt-12 space-y-3">
          {Q.map((x, i) => {
            const on = open === i;
            return (
              <Reveal as="li" key={x.q} delay={i * 50}>
                <div className={`overflow-hidden rounded-2xl border-2 bg-white transition-colors dark:bg-[#1F1E1D] ${on ? "border-[#459FF1]" : "border-[#E6E3DD] hover:border-[#C8CACD] dark:border-white/10"}`}>
                  <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center gap-4 px-7 py-6 text-left">
                    <span className="flex-1 text-[20px] font-semibold text-[#2A2A2A] dark:text-[#F1EFEA]">{x.q}</span>
                    <Plus size={22} strokeWidth={2} className={`shrink-0 text-[#459FF1] transition-transform duration-300 ${on ? "rotate-45" : ""}`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="overflow-hidden"><p className="px-7 pb-6 text-[18px] leading-8 text-[#2A2A2A]/80 dark:text-[#F1EFEA]/75">{x.a}</p></div></div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}