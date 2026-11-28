"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Moon, Sun, X } from "lucide-react";
import { NAV, SECTIONS, crumbFor, menuCols, section } from "./content";

const ink = "text-[#2A2A2A] dark:text-[#F2F3F4]";
const muted = "text-[#5F6368] dark:text-[#A3A6AA]";

export default function MarketingNav() {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [hov, setHov] = useState<string | null>(null);
  const [explore, setExplore] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [dark, setDark] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const crumb = crumbFor(path);

  useEffect(() => {
    try {
      setDark(
        localStorage.getItem("argus-theme") === "dark" ||
          document.documentElement.classList.contains("dark")
      );
    } catch {
      /* none */
    }
  }, []);

  useEffect(() => {
    setOpen(null);
    setHov(null);
    setMobile(false);
    setExplore(false);
  }, [path]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
        setExplore(false);
      }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const toggleTheme = () => {
    const n = !dark;
    setDark(n);
    document.documentElement.classList.toggle("dark", n);
    try {
      localStorage.setItem("argus-theme", n ? "dark" : "light");
    } catch {
      /* none */
    }
  };

  const enter = (k: string, hasMenu: boolean) => {
    clearTimeout(timer.current);
    setHov(k);
    setOpen(hasMenu ? k : null);
  };

  const leave = () => {
    timer.current = setTimeout(() => {
      setHov(null);
      setOpen(null);
    }, 140);
  };

  const sec = open ? section(open) : null;
  const top = 124; // fixed panel offset in pixels

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-[60]"
        onMouseLeave={leave}
        onMouseEnter={() => clearTimeout(timer.current)}
      >
        <div>
          <div className="mx-auto border-b border-[#E3E5E8] bg-white dark:border-white/10 dark:bg-[#141414]">
            <nav
              aria-label="Main"
              className="mx-auto flex h-[76px] max-w-[1280px] items-center gap-1 px-6 md:px-10"
            >
              <Link
                href="/"
                className="mr-6 flex items-center gap-2.5"
                aria-label="ARGUS home"
              >
                <img src="/Logo.svg" alt="" className="h-8 w-auto" />
                <span className={`mk-serif text-[26px] tracking-wide ${ink}`}>
                  ARGUS
                </span>
              </Link>

              <ul className="ml-auto hidden items-center lg:flex">
                {NAV.map((n) => {
                  const dim = hov !== null && hov !== n.key;
                  const cls = `flex h-11 items-center gap-1 rounded-full px-4 text-[17px] font-semibold transition-opacity duration-200 ${ink} ${
                    dim ? "opacity-45" : ""
                  }`;
                  return (
                    <li
                      key={n.key}
                      onMouseEnter={() => enter(n.key, !n.href)}
                    >
                      {n.href ? (
                        <Link href={n.href} className={cls}>
                          {n.label}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          aria-expanded={open === n.key}
                          aria-haspopup="true"
                          onClick={() =>
                            setOpen(open === n.key ? null : n.key)
                          }
                          className={cls}
                        >
                          {n.label}
                          <ChevronDown
                            size={15}
                            className={`transition-transform ${
                              open === n.key ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      )}
                    </li>
                  );
                })}
                <li onMouseEnter={() => enter("login", false)}>
                  <Link
                    href="/auth/login"
                    className={`flex h-11 items-center rounded-full px-4 text-[17px] font-semibold transition-opacity ${ink} ${
                      hov !== null && hov !== "login" ? "opacity-45" : ""
                    }`}
                  >
                    Sign in
                  </Link>
                </li>
              </ul>

              <div className="ml-auto flex items-center gap-2 lg:ml-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={dark ? "Light mode" : "Dark mode"}
                  className={`flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#C8CACD]/40 ${ink}`}
                >
                  {dark ? <Sun size={19} /> : <Moon size={19} />}
                </button>
                <Link
                  href="/contact-sales"
                  className={`hidden h-11 items-center rounded-full border border-[#C8CACD] px-5 text-[16px] font-semibold transition-colors hover:border-[#2A2A2A] dark:border-white/25 dark:hover:border-white md:flex ${ink}`}
                >
                  Contact sales
                </Link>
                <Link
                  href="/auth/login"
                  className="hidden h-11 items-center rounded-full bg-[#2A2A2A] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-black dark:bg-white dark:text-[#2A2A2A] dark:hover:bg-[#C8CACD] md:flex"
                >
                  Try ARGUS
                </Link>
                <button
                  type="button"
                  onClick={() => setMobile((v) => !v)}
                  aria-label="Menu"
                  aria-expanded={mobile}
                  className={`flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#C8CACD]/40 lg:hidden ${ink}`}
                >
                  {mobile ? <X size={21} /> : <Menu size={21} />}
                </button>
              </div>
            </nav>
          </div>

          <div className="border-b border-[#E3E5E8] bg-white dark:border-white/10 dark:bg-[#141414]">
            <div className="relative mx-auto flex h-11 max-w-[1280px] items-center justify-between px-6 text-[14.5px] md:px-10">
              <p className={muted}>
                {crumb.label}
                {crumb.page && (
                  <>
                    {" "}
                    <span className="mx-1.5 opacity-50">/</span>{" "}
                    <span className={ink}>{crumb.page}</span>
                  </>
                )}
              </p>
              {crumb.links.length > 0 && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setExplore((v) => !v)}
                    aria-expanded={explore}
                    className={`flex items-center gap-1.5 font-medium ${muted} hover:text-[#2A2A2A] dark:hover:text-white`}
                  >
                    Explore here{" "}
                    <ChevronDown
                      size={14}
                      className={explore ? "rotate-180" : ""}
                    />
                  </button>
                  {explore && (
                    <ul className="absolute right-0 top-full z-10 mt-2 max-h-[60dvh] w-60 overflow-y-auto rounded-xl border border-[#E3E5E8] bg-white p-1.5 shadow-xl dark:border-white/15 dark:bg-[#1B1B1B]">
                      {crumb.links.map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            className={`block rounded-lg px-3 py-2.5 text-[15px] hover:bg-[#F5F6F7] dark:hover:bg-white/10 ${ink}`}
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dropdown Panel */}
        {sec && (
          <div
            className="absolute left-1/2 hidden w-[min(1100px,calc(100vw-24px))] -translate-x-1/2 lg:block"
            style={{ top }}
          >
            <div
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E3E5E8] bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,.55)] dark:border-white/15 dark:bg-[#1B1B1B]"
              style={{ maxHeight: `calc(100dvh - ${top + 16}px)` }}
            >
              <div className="min-h-0 flex-1 overflow-y-auto p-8">
                <div
                  className="grid gap-x-10 gap-y-8"
                  style={{
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(230px, 1fr))",
                  }}
                >
                  {menuCols(sec.key).map((c) => (
                    <div key={c.h}>
                      <p
                        className={`mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] ${muted}`}
                      >
                        {c.h}
                      </p>
                      <ul className="space-y-1">
                        {c.items.map((p) => (
                          <li key={p.slug}>
                            <Link
                              href={`/${sec.key}/${p.slug}`}
                              className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F5F6F7] dark:hover:bg-white/10"
                            >
                              <span
                                className={`flex items-center gap-2 text-[17px] font-bold ${ink}`}
                              >
                                {p.title}
                                {p.planned && (
                                  <span className="rounded bg-[#459FF1]/15 px-1.5 py-0.5 text-[11px] font-semibold text-[#459FF1]">
                                    Planned
                                  </span>
                                )}
                              </span>
                              <span
                                className={`mt-0.5 block text-[14px] font-medium leading-5 ${muted}`}
                              >
                                {p.lead}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex shrink-0 items-center justify-between border-t border-[#E3E5E8] px-8 py-4 dark:border-white/10">
                <Link
                  href={`/${sec.key}`}
                  className={`text-[15px] font-semibold underline underline-offset-4 ${ink}`}
                >
                  All of {sec.label}
                </Link>
                <Link
                  href="/auth/login"
                  className="rounded-full bg-[#2A2A2A] px-5 py-2.5 text-[15px] font-semibold text-white dark:bg-white dark:text-[#2A2A2A]"
                >
                  Try ARGUS
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {mobile && (
        <div className="fixed inset-0 z-[55] overflow-y-auto bg-white pt-24 dark:bg-[#141414] lg:hidden">
          <ul className="mx-auto max-w-md space-y-6 px-6 pb-16">
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <Link
                  href={`/${s.key}`}
                  className={`mk-serif text-[28px] ${ink}`}
                >
                  {s.label}
                </Link>
                <ul className="mt-2 space-y-1">
                  {s.pages.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/${s.key}/${p.slug}`}
                        className={`block py-1.5 text-[17px] font-medium ${muted}`}
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li>
              <Link href="/pricing" className={`mk-serif text-[28px] ${ink}`}>
                Pricing
              </Link>
            </li>
            <li className="flex gap-3 pt-2">
              <Link
                href="/contact-sales"
                className={`flex h-[52px] flex-1 items-center justify-center rounded-full border border-[#C8CACD] text-[17px] font-semibold ${ink}`}
              >
                Contact sales
              </Link>
              <Link
                href="/auth/login"
                className="flex h-[52px] flex-1 items-center justify-center rounded-full bg-[#2A2A2A] text-[17px] font-semibold text-white dark:bg-white dark:text-[#2A2A2A]"
              >
                Try ARGUS
              </Link>
            </li>
          </ul>
        </div>
      )}
    </>
  );
}