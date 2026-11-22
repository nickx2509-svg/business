import Link from "next/link";
import { Check } from "lucide-react";
import Reveal from "../Reveal";

/* Placeholders: set your real plans and prices before launch */
const PLANS = [
  { n: "Free", p: "₹0", s: "For small teams getting started", c: "#94DD5F", pts: ["Up to 3 people", "1 manager", "Tasks, proof and verification", "Messenger and meetings"], cta: "Start free", hot: false },
  { n: "Pro", p: "Contact us", s: "For growing companies", c: "#459FF1", pts: ["More people and managers", "Reports and exports", "Longer audit history", "Priority support"], cta: "Talk to us", hot: true },
  { n: "Enterprise", p: "Custom", s: "For large organisations", c: "#B66FD9", pts: ["Custom limits", "Single sign-on", "Dedicated support", "Security review"], cta: "Contact sales", hot: false },
];

export default function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 px-5 py-28 md:px-8">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="mx-auto max-w-[700px] text-center">
          <p className="text-[17px] font-semibold text-[#94DD5F]">Pricing</p>
          <h2 className="mt-3 text-[40px] font-bold leading-tight tracking-tight text-[#2A2A2A] dark:text-[#F1EFEA] md:text-[56px]">Start free. Grow when you are ready.</h2>
        </Reveal>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <Reveal key={p.n} delay={i * 100}>
              <div style={{ "--accent": p.c, borderColor: p.hot ? p.c : undefined, borderWidth: p.hot ? 2 : undefined } as React.CSSProperties} className="card-hover flex h-full flex-col rounded-[28px] bg-white p-9 dark:bg-[#1F1E1D]">
                {p.hot && <span className="mb-4 w-fit rounded-full px-3 py-1 text-[14px] font-semibold text-[#2A2A2A]" style={{ background: p.c }}>Most popular</span>}
                <h3 className="text-[28px] font-bold text-[#2A2A2A] dark:text-[#F1EFEA]">{p.n}</h3>
                <p className="mt-1 text-[16.5px] text-[#6A6862]">{p.s}</p>
                <p className="mt-6 text-[44px] font-bold leading-none text-[#2A2A2A] dark:text-[#F1EFEA]">{p.p}</p>
                <ul className="mt-8 flex-1 space-y-4">{p.pts.map((x) => <li key={x} className="flex gap-3 text-[18px] text-[#2A2A2A]/85 dark:text-[#F1EFEA]/80"><Check size={21} strokeWidth={2.4} style={{ color: p.c }} className="mt-1 shrink-0" />{x}</li>)}</ul>
                <Link href="/auth/login" className="mt-9 flex h-14 items-center justify-center rounded-full text-[18px] font-semibold text-[#2A2A2A] transition-all hover:-translate-y-0.5" style={{ background: p.c }}>{p.cta}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}