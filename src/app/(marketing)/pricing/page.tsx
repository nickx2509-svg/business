import Link from "next/link";
import Reveal from "../../../components/marketing/Reveal";
import { PageHead, Section, ink, muted } from "../../../components/marketing/ui";

const PLANS = [
  { n: "Free", p: "₹0", s: "For small teams getting started", pts: ["Up to 3 people", "1 manager", "Tasks, proof and verification", "Messenger and meetings"], cta: "Start free", hot: false },
  { n: "Pro", p: "Contact us", s: "For growing companies", pts: ["More people and managers", "Reports and exports", "Longer audit history", "Priority support"], cta: "Talk to us", hot: true },
  { n: "Enterprise", p: "Custom", s: "For large organisations", pts: ["Custom limits", "Single sign-on", "Dedicated support", "Security review"], cta: "Contact sales", hot: false },
];

export default function Page() {
  return (
    <>
      <PageHead label="Pricing" title="Start free. Grow when you are ready." text="Prices for Pro and Enterprise are not final. Contact us for a quote." />
      <Section>
        <div className="grid gap-6 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <Reveal key={p.n} delay={i * 90}>
              <div className={`mk-card flex h-full flex-col rounded-2xl p-9 ${p.hot ? "!border-[#459FF1]" : ""}`}>
                <div className="flex items-center gap-3"><h2 className={`text-[28px] font-bold ${ink}`}>{p.n}</h2>{p.hot && <span className="text-[15px] font-semibold text-[#459FF1]">Most popular</span>}</div>
                <p className={`mt-1 text-[17px] ${muted}`}>{p.s}</p>
                <p className={`mt-6 text-[42px] font-bold leading-none ${ink}`}>{p.p}</p>
                <ul className="mt-8 flex-1 space-y-4">{p.pts.map((x) => <li key={x} className={`border-t border-[#E3E5E8] pt-4 text-[18px] dark:border-white/10 ${ink}`}>{x}</li>)}</ul>
                <Link href="/auth/login" className="mt-8 flex h-14 items-center justify-center rounded-full border border-[#C8CACD] text-[18px] font-semibold text-[#2A2A2A] transition-colors hover:border-[#2A2A2A] hover:bg-[#2A2A2A] hover:text-white dark:border-white/20 dark:text-[#F2F3F4] dark:hover:border-white dark:hover:bg-white dark:hover:text-[#2A2A2A]">{p.cta}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}