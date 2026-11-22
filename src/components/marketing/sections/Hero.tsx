"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, MessageSquare, Video } from "lucide-react";
import Reveal from "../Reveal";
import DemoMock from "../DemoMock";
import { useScrollY } from "../useScrollY";

export default function Hero() {
  const y = useScrollY();
  const lift = Math.min(y, 600);
  return (
    <section className="relative overflow-hidden px-5 pb-28 pt-40 md:px-8 md:pt-48">
      <span className="glow -left-24 top-10 h-[420px] w-[420px] bg-[#B66FD9]" />
      <span className="glow right-[-80px] top-40 h-[380px] w-[380px] bg-[#459FF1]" style={{ animationDelay: "-4s" }} />
      <span className="glow bottom-0 left-1/3 h-[320px] w-[320px] bg-[#94DD5F]" style={{ animationDelay: "-8s" }} />

      <div className="relative mx-auto max-w-[1100px] text-center">
        <Reveal><span className="inline-flex items-center gap-2 rounded-full border border-[#C8CACD] bg-white/70 px-4 py-2 text-[15px] font-medium text-[#2A2A2A] backdrop-blur dark:border-white/15 dark:bg-white/5 dark:text-[#F1EFEA]"><span className="h-2 w-2 rounded-full bg-[#94DD5F]" /> Work you can prove, not just report</span></Reveal>
        <Reveal delay={80}><h1 className="mt-7 text-[44px] font-bold leading-[1.04] tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] sm:text-[64px] md:text-[84px]">
          Assign it. <span className="text-[#B66FD9]">Prove</span> it. <span className="text-[#459FF1]">Verify</span> it.</h1></Reveal>
        <Reveal delay={160}><p className="mx-auto mt-7 max-w-[760px] text-[20px] leading-9 text-[#2A2A2A]/80 dark:text-[#F1EFEA]/75 md:text-[23px]">ARGUS is the workforce operating system where every task ends with evidence. Your team does the work, shows the proof, and a manager confirms it. Nothing is “done” until it is verified.</p></Reveal>
        <Reveal delay={240}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/auth/login" className="group flex h-14 items-center gap-2.5 rounded-full bg-[#2A2A2A] px-8 text-[18px] font-semibold text-white shadow-[0_14px_34px_-14px_rgba(42,42,42,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[#459FF1] dark:bg-[#F1EFEA] dark:text-[#2A2A2A] dark:hover:bg-[#459FF1] dark:hover:text-white">Start free <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></Link>
            <a href="#loop" className="flex h-14 items-center rounded-full border-2 border-[#C8CACD] px-8 text-[18px] font-semibold text-[#2A2A2A] transition-all hover:-translate-y-0.5 hover:border-[#B66FD9] dark:text-[#F1EFEA]">See how it works</a>
          </div>
          <p className="mt-5 text-[15px] text-[#2A2A2A]/60 dark:text-[#F1EFEA]/55">Free for small teams. No card needed.</p>
        </Reveal>

        <Reveal from="zoom" delay={320} className="relative mx-auto mt-16 max-w-[1000px]">
          <div style={{ transform: `translateY(${lift * -0.06}px)` }} className="relative">
            <div className="absolute -inset-px rounded-[24px] bg-gradient-to-br from-[#B66FD9] via-[#459FF1] to-[#94DD5F] opacity-60 blur-[1px]" aria-hidden="true" />
            <div className="relative"><DemoMock /></div>
            <div className="bob absolute -left-4 top-24 hidden rounded-2xl border border-[#94DD5F] bg-white px-4 py-3 shadow-xl dark:bg-[#1F1E1D] md:flex md:items-center md:gap-3"><BadgeCheck size={22} className="text-[#94DD5F]" /><div className="text-left"><p className="text-[15px] font-semibold text-[#2A2A2A] dark:text-[#F1EFEA]">Verified</p><p className="text-[13px] text-[#6A6862]">Safety check · 2 min ago</p></div></div>
            <div className="bob absolute -right-4 top-52 hidden rounded-2xl border border-[#EBA35B] bg-white px-4 py-3 shadow-xl dark:bg-[#1F1E1D] md:flex md:items-center md:gap-3" style={{ animationDelay: "-2s" }}><MessageSquare size={22} className="text-[#EBA35B]" /><div className="text-left"><p className="text-[15px] font-semibold text-[#2A2A2A] dark:text-[#F1EFEA]">Rahul</p><p className="text-[13px] text-[#6A6862]">Photos are uploaded</p></div></div>
            <div className="bob absolute -bottom-6 left-1/4 hidden rounded-2xl border border-[#459FF1] bg-white px-4 py-3 shadow-xl dark:bg-[#1F1E1D] md:flex md:items-center md:gap-3" style={{ animationDelay: "-4s" }}><Video size={22} className="text-[#459FF1]" /><div className="text-left"><p className="text-[15px] font-semibold text-[#2A2A2A] dark:text-[#F1EFEA]">Review call</p><p className="text-[13px] text-[#6A6862]">Starts in 10 min</p></div></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}