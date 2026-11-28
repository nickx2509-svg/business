"use client";
import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import Reveal from "./Reveal";
import { FREE, PRICE, PRO } from "./pricingData";
import { ink, muted } from "./ui";

export default function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <div>
      <Reveal className="mb-10 flex justify-center">
        <div role="radiogroup" aria-label="Billing period" className="flex rounded-full border border-[#E3E5E8] p-1 dark:border-white/15">
          {([["monthly", "Monthly"], ["yearly", "Yearly"]] as const).map(([k, l]) => {
            const on = (k === "yearly") === yearly;
            return <button key={k} type="button" role="radio" aria-checked={on} onClick={() => setYearly(k === "yearly")} className={`rounded-full px-6 py-2.5 text-[16px] font-semibold transition-colors ${on ? "bg-[#2A2A2A] text-white dark:bg-white dark:text-[#2A2A2A]" : ink}`}>{l}{k === "yearly" && <span className={`ml-2 text-[14px] ${on ? "" : "text-[#459FF1]"}`}>Save 20%</span>}</button>;
          })}
        </div>
      </Reveal>

      <div className="mx-auto grid max-w-[980px] gap-6 md:grid-cols-[1fr_1.25fr]">
        <Reveal>
          <section className="mk-card h-full rounded-2xl p-9">
            <h3 className={`mk-serif text-[28px] ${ink}`}>Free</h3><p className={`mt-1 text-[16px] font-medium ${muted}`}>For small teams getting started</p>
            <p className={`mk-serif mt-6 text-[48px] leading-none ${ink}`}>$0</p>
            <ul className="mt-8 space-y-3.5 border-t border-[#E3E5E8] pt-6 dark:border-white/10">{FREE.map((f) => <li key={f} className={`flex gap-3 text-[17px] font-medium ${ink}`}><Check size={18} strokeWidth={2.4} className="mt-1 shrink-0 text-[#8A8D91]" />{f}</li>)}</ul>
            <Link href="/auth/login" className={`mt-8 flex h-[52px] items-center justify-center rounded-full border border-[#C8CACD] text-[17px] font-semibold transition-colors hover:border-[#2A2A2A] dark:border-white/25 dark:hover:border-white ${ink}`}>Try ARGUS free</Link>
          </section>
        </Reveal>
        <Reveal delay={100}>
          <section className="mk-card h-full rounded-2xl p-9 !border-[#459FF1]">
            <div className="flex items-center gap-3"><h3 className={`mk-serif text-[28px] ${ink}`}>Pro</h3><span className="text-[15px] font-semibold text-[#459FF1]">Most popular</span></div>
            <p className={`mt-1 text-[16px] font-medium ${muted}`}>For teams that run on proof and approval</p>
            <p className="mt-6 flex flex-wrap items-baseline gap-2"><span className={`mk-serif text-[48px] leading-none ${ink}`}>${yearly ? PRICE.yearly : PRICE.monthly}</span><span className={`text-[16px] font-medium ${muted}`}>per month{yearly && ` · billed yearly ($${PRICE.yearlyTotal})`}</span></p>
            <p className={`mt-6 text-[15px] font-medium ${muted}`}>Everything in Free, plus:</p>
            <ul className="mt-4 space-y-3.5">{PRO.map((f) => <li key={f} className={`flex gap-3 text-[17px] font-medium ${ink}`}><Check size={18} strokeWidth={2.4} className="mt-1 shrink-0 text-[#459FF1]" />{f}</li>)}</ul>
            <Link href="/auth/login" className="mt-8 flex h-[52px] items-center justify-center rounded-full bg-[#2A2A2A] text-[17px] font-semibold text-white transition-colors hover:bg-black dark:bg-white dark:text-[#2A2A2A] dark:hover:bg-[#C8CACD]">Try ARGUS Pro</Link>
            <p className={`mt-3 text-center text-[13px] ${muted}`}>You choose payment inside your workspace. Cancel anytime.</p>
          </section>
        </Reveal>
      </div>
    </div>
  );
}