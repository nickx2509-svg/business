import Link from "next/link";
import Reveal from "./Reveal";
import { Section, Title, ink, muted } from "./ui";

const pill = (c: string, t: string) => <span className="mx-0.5 inline-block rounded-md px-2 py-0.5 text-[0.85em] font-semibold" style={{ background: `${c}26`, color: c, fontFamily: "var(--font-hanken), system-ui, sans-serif" }}>{t}</span>;

export default function AssistantDemo() {
  return (
    <Section id="assistant">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Title label="ARGUS Assistant" title="Ask your company anything." text="How many people do we have? Which department has the most overdue work? What was exported last week? Answers come from your own data, inside what each person is allowed to see." />
          <ul className={`space-y-3 text-[18px] font-medium ${ink}`}>{["Read-only: it can never change anything", "Role limits apply: employees get their own work, managers their teams", "It cannot read private messages"].map((t) => <li key={t} className="flex gap-3"><i className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[#459FF1]" />{t}</li>)}</ul>
          <Link href="/product/assistant" className={`mt-8 inline-block text-[17px] font-semibold underline underline-offset-4 ${ink}`}>How the assistant stays safe</Link>
        </div>
        <Reveal from="right">
          <div className="rounded-3xl border border-[#E3E5E8] bg-white p-7 shadow-[0_30px_70px_-40px_rgba(0,0,0,.5)] dark:border-white/15 dark:bg-[#1B1B1B]">
            <p className={`ml-auto w-fit rounded-2xl bg-[#F5F6F7] px-5 py-3 text-[16px] font-medium dark:bg-white/10 ${ink}`}>Which projects are at risk, and why?</p>
            <div className={`mk-long mt-6 text-[18px] leading-[1.85] ${ink}`}>
              <p><u className="decoration-[#459FF1] decoration-2 underline-offset-[5px]">Two of your five running projects need attention.</u> {pill("#C98D51", "Warehouse move")} is behind schedule and {pill("#DE6E78", "Vendor renewals")} has 3 overdue tasks.</p>
              <p className="mt-4">The other three are {pill("#70B8FE", "on track")}.</p>
            </div>
            <ul className="mt-6 space-y-3 border-t border-[#E3E5E8] pt-5 text-[13.5px] font-medium dark:border-white/10">
              {([["Warehouse move", 58, "#C98D51"], ["Vendor renewals", 34, "#DE6E78"], ["Audit prep", 81, "#70B8FE"]] as const).map(([l, v, c]) => (
                <li key={l} className="grid grid-cols-[120px_1fr_36px] items-center gap-3"><span className={muted}>{l}</span><span className="h-2 overflow-hidden rounded-full bg-[#E3E5E8] dark:bg-white/10"><span className="block h-full rounded-full" style={{ width: `${v}%`, background: c }} /></span><span className={`text-right ${ink}`}>{v}%</span></li>
              ))}
            </ul>
            <p className={`mt-4 text-[12.5px] ${muted}`}>Illustration. Based on: Projects · Scope: Whole company</p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}