"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Item<T extends string> = { id: T; label: React.ReactNode; count?: number };
type Props<T extends string> = { items: Item<T>[]; value: T; onChange: (v: T) => void; label: string; className?: string };

/* The active pill slides to the new tab instead of jumping */
export default function SlidingTabs<T extends string>({ items, value, onChange, label, className = "" }: Props<T>) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; w: number } | null>(null);
  const [ready, setReady] = useState(false);

  const measure = () => { const el = refs.current[value]; if (el) setPos({ x: el.offsetLeft, w: el.offsetWidth }); };
  useLayoutEffect(measure, [value, items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const r = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(r); }, []);
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(box.current);
    return () => ro.disconnect();
  }); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={box} role="tablist" aria-label={label} className={`relative inline-flex rounded-xl bg-[var(--tab-bg)] p-1 ${className}`}>
      {pos && (
        <span aria-hidden="true" className="absolute bottom-1 left-0 top-1 rounded-[9px] bg-[var(--tab-active)]"
          style={{ width: pos.w, transform: `translateX(${pos.x}px)`, transition: ready ? "transform .32s cubic-bezier(.4,0,.2,1), width .32s cubic-bezier(.4,0,.2,1)" : "none" }} />
      )}
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button key={it.id} ref={(el) => { refs.current[it.id] = el; }} type="button" role="tab" aria-selected={on} onClick={() => onChange(it.id)}
            className={`relative z-10 flex h-9 items-center gap-2 rounded-[9px] px-4 text-[14.5px] font-medium transition-colors duration-200 ${on ? "text-fg" : "text-[#7F7A69] hover:text-fg"}`}>
            {it.label}{it.count !== undefined && <span className="tabular text-[12.5px] opacity-70">{it.count}</span>}
          </button>
        );
      })}
    </div>
  );
}