"use client";

import { useEffect, useState } from "react";

export default function GlassBar({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // capture phase, so it works whichever element is the scrolling one
    const f = (e: Event) => { const t = e.target as Document | HTMLElement; setOn(((t as Document).scrollingElement?.scrollTop ?? (t as HTMLElement).scrollTop ?? 0) > 6); };
    document.addEventListener("scroll", f, true);
    return () => document.removeEventListener("scroll", f, true);
  }, []);
  return (
    <div className={`sticky top-0 z-30 border-b transition-[background-color,backdrop-filter,border-color] duration-300 ${on ? "border-line bg-app/55 backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-app"} ${className}`}>
      {children}
    </div>
  );
}