"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useScrollY } from "./useScrollY";

const LINKS = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/security", label: "Security" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

export default function MarketingNav() {
  const y = useScrollY();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const scrolled = y > 40;

  useEffect(() => {
    try { setDark(localStorage.getItem("argus-theme") === "dark" || document.documentElement.classList.contains("dark")); } catch {}
  }, []);
  useEffect(() => setOpen(false), [path]);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("argus-theme", next ? "dark" : "light"); } catch {}
  };

  const ink = "text-[#2A2A2A] dark:text-[#F2F3F4]";

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[60] flex justify-center px-3 transition-[padding] duration-500" style={{ paddingTop: scrolled ? 12 : 0 }}>
        <nav aria-label="Main" className={`flex w-full items-center gap-4 transition-all duration-500 ${
          scrolled
            ? "max-w-[940px] rounded-full border border-[#C8CACD] bg-white/80 px-5 py-2.5 shadow-[0_8px_30px_-16px_rgba(0,0,0,0.35)] backdrop-blur-xl dark:border-white/15 dark:bg-[#141414]/80"
            : "max-w-[1240px] border-b border-[#E3E5E8] bg-white px-6 py-5 dark:border-white/10 dark:bg-[#141414] md:px-10"
        }`}>
          <Link href="/" className="flex items-center gap-2.5" aria-label="ARGUS home">
            <img src="/Logo.svg" alt="" className={`w-auto transition-all duration-500 ${scrolled ? "h-6" : "h-7"}`} />
            <span className={`font-semibold tracking-wide ${ink} ${scrolled ? "text-[18px]" : "text-[21px]"}`}>ARGUS</span>
          </Link>

          <ul className="ml-8 hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => {
              const on = path === l.href;
              return (
                <li key={l.href}>
                  <Link href={l.href} aria-current={on ? "page" : undefined}
                    className={`rounded-full px-4 py-2 text-[17px] font-medium transition-colors ${on ? "text-[#459FF1]" : `${ink} hover:text-[#459FF1]`}`}>{l.label}</Link>
                </li>
              );
            })}
          </ul>

          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={toggle} aria-label={dark ? "Light mode" : "Dark mode"} className={`flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#C8CACD]/40 ${ink}`}>
              {dark ? <Sun size={19} strokeWidth={1.7} /> : <Moon size={19} strokeWidth={1.7} />}
            </button>
            <Link href="/auth/login" className={`hidden h-10 items-center rounded-full px-4 text-[17px] font-medium hover:text-[#459FF1] sm:flex ${ink}`}>Sign in</Link>
            <Link href="/auth/login" className="hidden h-11 items-center rounded-full bg-[#2A2A2A] px-6 text-[17px] font-semibold text-white transition-colors hover:bg-black dark:bg-white dark:text-[#2A2A2A] dark:hover:bg-[#C8CACD] sm:flex">Get started</Link>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu" className={`flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#C8CACD]/40 lg:hidden ${ink}`}>{open ? <X size={21} /> : <Menu size={21} />}</button>
          </div>
        </nav>
      </header>

      {open && (
        <div className="fixed inset-0 z-[55] bg-white pt-24 dark:bg-[#141414] lg:hidden">
          <ul className="mx-auto max-w-md space-y-1 px-6">
            {LINKS.map((l) => <li key={l.href}><Link href={l.href} className={`block border-b border-[#E3E5E8] py-4 text-[24px] font-semibold dark:border-white/10 ${ink}`}>{l.label}</Link></li>)}
            <li className="pt-6"><Link href="/auth/login" className="flex h-14 items-center justify-center rounded-full bg-[#2A2A2A] text-[19px] font-semibold text-white dark:bg-white dark:text-[#2A2A2A]">Get started</Link></li>
          </ul>
        </div>
      )}
    </>
  );
}