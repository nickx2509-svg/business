"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CornerDownLeft, Sparkles } from "lucide-react";
import { useDropdown } from "./useDropdown";
import { useMe } from "../../hook/auth/useAuth";

const STARTERS: Record<string, string[]> = {
  ADMIN: ["Summarize the company today", "Which projects are at risk?", "How many people do we have by role?"],
  MANAGER: ["What is waiting for my approval?", "Who on my team has overdue work?", "Summarize my team this week"],
  EMPLOYEE: ["What should I work on first?", "Which of my items are overdue?", "What meetings do I have today?"],
};

/* A hint pill in the header. Opening it gives a quick-ask box, and Enter continues in the Assistant. */
export default function AskArgus() {
  const { workspace: slug } = useParams<{ workspace: string }>();
  const router = useRouter();
  const { role } = useMe();
  const dd = useDropdown();
  const [q, setQ] = useState("");
  const box = useRef<HTMLInputElement>(null);

  useEffect(() => { if (dd.open) setTimeout(() => box.current?.focus(), 30); }, [dd.open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() === "a") { e.preventDefault(); dd.setOpen(true); }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [dd]);

  const go = (text: string) => {
    const t = text.trim();
    if (!t) return;
    dd.setOpen(false); setQ("");
    router.push(`/${slug}/assistant?ask=${encodeURIComponent(t.slice(0, 500))}`);
  };
  const list = STARTERS[role ?? "EMPLOYEE"] ?? STARTERS.EMPLOYEE;

  return (
    <div ref={dd.ref} className="relative">
      <button type="button" onClick={() => dd.setOpen((v) => !v)} aria-haspopup="dialog" aria-expanded={dd.open} aria-label="Ask ARGUS"
        className={`flex h-10 items-center gap-2.5 rounded-xl px-3.5 text-[14px] font-medium transition-colors ${dd.open ? "bg-[#303030] text-[#EDEBE6]" : "bg-[#262626] text-[#9A9688] hover:bg-[#303030] hover:text-[#EDEBE6]"}`}>
        <Sparkles size={17} className="text-[#70B8FE]" /><span className="hidden xl:inline">Ask ARGUS</span>
        <kbd className="hidden rounded bg-[#3B3B3B] px-1.5 text-[11.5px] text-[#B5B5B5] xl:inline">A</kbd>
      </button>

      {dd.open && (
        <div role="dialog" aria-label="Ask ARGUS" className="absolute right-0 top-full z-50 mt-2 w-[min(94vw,420px)] rounded-2xl bg-[#303030] p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,.8)]">
          <form onSubmit={(e) => { e.preventDefault(); go(q); }} className="flex items-center gap-2 rounded-xl bg-[#2A2A2A] px-3 focus-within:ring-2 focus-within:ring-[#257DE0]">
            <input ref={box} value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder="Ask about your work, people or projects" aria-label="Your question" className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-[#EDEDED] outline-none placeholder:text-[#7F7A69]" />
            <button type="submit" disabled={!q.trim()} aria-label="Ask" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFEFEF] text-[#1F1F1F] transition-colors hover:bg-[#D7D7D7] disabled:opacity-35"><CornerDownLeft size={16} /></button>
          </form>
          <p className="px-2 pb-1 pt-3 text-[12px] font-medium uppercase tracking-[0.08em] text-[#7F7A69]">Try asking</p>
          <ul>{list.map((s) => <li key={s}><button type="button" onClick={() => go(s)} className="w-full rounded-lg px-2.5 py-2.5 text-left text-[14.5px] text-[#E8E8E8] transition-colors hover:bg-[#4F4F4F]">{s}</button></li>)}</ul>
        </div>
      )}
    </div>
  );
}