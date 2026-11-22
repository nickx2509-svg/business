"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

const Q = [
  ["What does “verified” actually mean?", "A manager or admin who is not the assignee looked at the proof and confirmed it. Tasks you assign to yourself skip this step."],
  ["Can an admin read private messages?", "No. Direct messages and groups are visible only to their members, including to admins."],
  ["What kinds of proof can people upload?", "Photos, PDFs, Word, Excel and PowerPoint files, audio, and written notes, up to 10 MB each. Files are private."],
  ["Do I need a video tool as well?", "ARGUS includes meetings tied to tasks, including a review call where you can verify proof together."],
  ["Can I export my data?", "Yes. Reports export to Excel, PDF, Word and CSV, and each export is recorded."],
  ["How many people can I add on the free plan?", "Up to 3 people with 1 manager. Upgrade when you need more."],
];

export default function FaqList() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-[#E3E5E8] border-y border-[#E3E5E8] dark:divide-white/10 dark:border-white/10">
      {Q.map(([q, a], i) => {
        const on = open === i;
        return (
          <li key={q}>
            <button type="button" onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center gap-4 py-7 text-left">
              <span className={`flex-1 text-[22px] font-semibold ${on ? "text-[#459FF1]" : "text-[#2A2A2A] dark:text-[#F2F3F4]"}`}>{q}</span>
              <Plus size={22} strokeWidth={1.8} className={`shrink-0 text-[#5F6368] transition-transform duration-300 ${on ? "rotate-45" : ""}`} />
            </button>
            <div className={`grid transition-all duration-300 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="overflow-hidden"><p className="pb-7 text-[19px] leading-8 text-[#5F6368] dark:text-[#A3A6AA]">{a}</p></div></div>
          </li>
        );
      })}
    </ul>
  );
}