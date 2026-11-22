"use client";

import { useEffect, useRef, useState } from "react";

type Props = { children: React.ReactNode; className?: string; delay?: number; from?: "up" | "left" | "right" | "zoom"; as?: "div" | "li" | "section" };

/* Fades a block in the first time it scrolls into view */
export default function Reveal({ children, className = "", delay = 0, from = "up", as: Tag = "div" }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const dir = from === "left" ? "rv-left" : from === "right" ? "rv-right" : from === "zoom" ? "rv-zoom" : "";
  return (
    <Tag ref={ref as never} style={{ "--d": `${delay}ms` } as React.CSSProperties} className={`rv ${dir} ${on ? "in" : ""} ${className}`}>
      {children}
    </Tag>
  );
}