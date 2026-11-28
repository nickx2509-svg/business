"use client";
import { useEffect, useRef, useState } from "react";
import { ink } from "./ui";

const HUBS = [
  { h: "Assign work", l: ["Smart assignee search", "Work material", "Due dates and priority"] },
  { h: "Prove it", l: ["Photos and documents", "Audio and notes", "Locked on submit"] },
  { h: "Verify", l: ["Approve or send back", "Written reasons", "No self-approval"] },
  { h: "Understand", l: ["Role-based Home", "Reports and exports", "ARGUS Assistant"] },
  { h: "Talk", l: ["Messenger", "Broadcasts", "Meetings"] },
  { h: "Stay in control", l: ["Roles on the server", "Audit trail", "Private by default"] },
];
const CX = 500, CY = 310;
const pt = (a: number, rx: number, ry: number) => [CX + Math.cos(a) * rx, CY + Math.sin(a) * ry];

export default function CapabilityMap() {
  const [hub, setHub] = useState<number | null>(null);
  const [on, setOn] = useState(false);
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, []);

  return (
    <section id="map" className="scroll-mt-24 bg-[#F5F6F7] px-5 py-28 dark:bg-[#1B1B1B] md:px-10">
      <h2 className={`mk-serif text-center text-[42px] md:text-[60px] ${ink}`}>See what ARGUS can do</h2>
      <div className="mx-auto mt-12 max-w-[1100px] overflow-x-auto">
        <svg ref={ref} viewBox="0 0 1000 620" className="mx-auto min-w-[760px]" role="img" aria-label="Capabilities of ARGUS">
          {HUBS.map((x, i) => {
            const a = (i / HUBS.length) * Math.PI * 2 - Math.PI / 2;
            const [hx, hy] = pt(a, 270, 190);
            const lit = hub === null || hub === i;
            return (
              <g key={x.h} style={{ opacity: lit ? 1 : 0.22, transition: "opacity .3s" }} onMouseEnter={() => setHub(i)} onMouseLeave={() => setHub(null)} onFocus={() => setHub(i)} onBlur={() => setHub(null)} tabIndex={0}>
                <line x1={CX} y1={CY} x2={hx} y2={hy} stroke={hub === i ? "#459FF1" : "currentColor"} strokeOpacity={hub === i ? 1 : 0.25} strokeWidth="1.2" className="text-[#2A2A2A] dark:text-white" style={{ strokeDasharray: 400, strokeDashoffset: on ? 0 : 400, transition: `stroke-dashoffset 1.2s ease ${i * 120}ms` }} />
                {x.l.map((leaf, k) => {
                  const spread = (k - (x.l.length - 1) / 2) * 0.5;
                  const lx = hx + Math.cos(a + spread) * 130, ly = hy + Math.sin(a + spread) * 100;
                  const right = lx >= hx;
                  return (
                    <g key={leaf}>
                      <line x1={hx} y1={hy} x2={lx} y2={ly} stroke="currentColor" strokeOpacity="0.2" className="text-[#2A2A2A] dark:text-white" style={{ strokeDasharray: 200, strokeDashoffset: on ? 0 : 200, transition: `stroke-dashoffset 1s ease ${600 + i * 120}ms` }} />
                      <text x={lx + (right ? 8 : -8)} y={ly + 4} textAnchor={right ? "start" : "end"} fontSize="14" fontWeight="600" fill={hub === i ? "#459FF1" : "#8A8D91"} style={{ transition: "fill .3s" }}>{leaf}</text>
                    </g>
                  );
                })}
                <text x={hx} y={hy + 5} textAnchor="middle" fontSize="19" fontWeight="700" className="fill-[#2A2A2A] dark:fill-white" style={{ fontFamily: "Georgia, serif", paintOrder: "stroke", stroke: "var(--soft)", strokeWidth: 8 }}>{x.h}</text>
              </g>
            );
          })}
          <text x={CX} y={CY + 10} textAnchor="middle" fontSize="40" fontWeight="700" className="fill-[#2A2A2A] dark:fill-white" style={{ fontFamily: "Georgia, serif", paintOrder: "stroke", stroke: "var(--soft)", strokeWidth: 12 }}>ARGUS</text>
        </svg>
      </div>
    </section>
  );
}