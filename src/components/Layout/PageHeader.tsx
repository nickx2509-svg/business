"use client";

import { useEffect, useRef, useState } from "react";
import HeaderActions from "./HeaderActions";

type Props = {
  title?: string;            // leave empty on Home
  actions?: React.ReactNode; // page-specific buttons, shown before the shared tools
  detail?: boolean;          // true on a task or project page
};

export default function PageHeader({ title, actions, detail = false }: Props) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinel} className="h-px" aria-hidden="true" />
      <header
        className={`sticky top-0 z-20 flex h-[52px] items-center justify-between gap-4 border-b bg-app pl-14 pr-5 transition-colors duration-150 md:pl-6 md:pr-6 group-data-[sidebar=closed]/main:md:pl-14 ${
          scrolled ? "border-line" : "border-transparent"
        }`}
      >
        <h1 className="min-w-0 truncate text-[14px] font-medium text-fg">{title}</h1>

        <div className="flex shrink-0 items-center gap-2">
          {actions}
          <HeaderActions detail={detail} />
        </div>
      </header>
    </>
  );
}