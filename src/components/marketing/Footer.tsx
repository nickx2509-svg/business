"use client";
import Link from "next/link";
import { SECTIONS } from "./content";

export default function Footer() {
  return (
    <footer className="border-t border-[#E3E5E8] px-5 py-16 dark:border-white/10 md:px-10">
      <div className="mx-auto grid max-w-[1180px] gap-12 md:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div>
          <div className="flex items-center gap-2.5"><img src="/Logo.svg" alt="" className="h-8 w-auto" /><span className="mk-serif text-[26px] text-[#2A2A2A] dark:text-[#F2F3F4]">ARGUS</span></div>
          <p className="mk-long mt-4 max-w-[300px] text-[16px] leading-7 text-[#5F6368] dark:text-[#A3A6AA]">The workforce operating system for accountable, verifiable work.</p>
        </div>
        {SECTIONS.map((s) => (
          <div key={s.key}>
            <Link href={`/${s.key}`} className="text-[16px] font-bold text-[#2A2A2A] dark:text-[#F2F3F4]">{s.label}</Link>
            <ul className="mt-4 space-y-2.5">{s.pages.slice(0, 6).map((p) => <li key={p.slug}><Link href={`/${s.key}/${p.slug}`} className="text-[15.5px] font-medium text-[#5F6368] hover:text-[#459FF1] dark:text-[#A3A6AA]">{p.title}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-12 flex max-w-[1180px] flex-wrap items-center gap-x-8 gap-y-2 text-[14.5px] font-medium text-[#5F6368] dark:text-[#A3A6AA]">
        <span>© {new Date().getFullYear()} ARGUS</span>
        <Link href="/pricing" className="hover:text-[#459FF1]">Pricing</Link>
        <Link href="/contact-sales" className="hover:text-[#459FF1]">Contact sales</Link>
        <Link href="/auth/login" className="hover:text-[#459FF1]">Sign in</Link>
        <button type="button" onClick={() => window.dispatchEvent(new Event("argus-cookie-open"))} className="hover:text-[#459FF1]">Cookie settings</button>
      </div>
    </footer>
  );
}