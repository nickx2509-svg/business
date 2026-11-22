"use client";

import { useEffect, useRef, useState } from "react";

function Count({ to, suffix = "", c }: { to: number; suffix?: string; c: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (reduce) return setV(to);
      const t0 = performance.now();
      const step = (t: number) => { const p = Math.min(1, (t - t0) / 1400); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <p ref={ref} className="tabular text-[56px] font-bold leading-none md:text-[72px]" style={{ color: c }}>{v}{suffix}</p>;
}

/* Replace these with your real, measured numbers before launch */
const S = [
  { to: 3, suffix: "×", l: "faster verification than chasing updates", c: "#459FF1" },
  { to: 100, suffix: "%", l: "of finished tasks carry evidence", c: "#94DD5F" },
  { to: 24, suffix: "h", l: "flag when proof waits too long", c: "#EBA35B" },
  { to: 0, suffix: "", l: "tasks marked done without a check", c: "#B66FD9" },
];

export default function Stats() {
  return (
    <section aria-label="Numbers" className="bg-[#2A2A2A] px-5 py-24 md:px-8">
      <div className="mx-auto grid max-w-[1200px] gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {S.map((s) => (
          <div key={s.l} className="text-center">
            <Count to={s.to} suffix={s.suffix} c={s.c} />
            <p className="mx-auto mt-4 max-w-[220px] text-[18px] leading-7 text-[#C8CACD]">{s.l}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 text-center text-[14px] text-[#C8CACD]/60">Illustrative targets. Replace with your measured results.</p>
    </section>
  );
}