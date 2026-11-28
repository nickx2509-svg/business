"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import GlassBar from "../Layout/GlassBar";
import PlanMark from "./PlanMark";
import { billingApi, useBilling } from "../../hook/billing/useBilling";
import { toFailure } from "../../lib/api/api-client";

const MUTED = "text-[#7F7A69]";
const FREE_FEATURES = ["Up to 3 people and 1 manager", "Tasks with proof and approval", "Messenger, groups and broadcasts", "Meetings tied to work", "Projects, teams and departments"];
const PRO_FEATURES = ["More people and managers", "Reports exported to Excel, PDF and Word", "Longer audit history", "Higher Assistant limits", "Priority support"];
const date = (iso: string | null) => (iso ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso)) : "");

export default function BillingPage({ slug }: { slug: string }) {
  const router = useRouter();
  const { data, error } = useBilling();
  const [interval, setInterval] = useState<"monthly" | "yearly">("yearly");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const Bar = (
    <GlassBar><div className="flex h-14 items-center gap-3 px-4 md:px-6">
      <button type="button" onClick={() => router.back()} aria-label="Back" className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg`}><ArrowLeft size={19} /></button>
      <nav className="flex items-center gap-2 text-[14.5px]"><span className={MUTED}>Settings</span><span className="text-[#5A5D61]">/</span><span className="font-medium text-fg">Plan &amp; billing</span></nav>
    </div></GlassBar>
  );

  if (error) return <>{Bar}<div className="page-width px-5 pt-20 text-center md:px-8"><p className="text-[16px] text-fg">Could not load billing</p><p className={`mt-1 text-[14px] ${MUTED}`}>{error}</p></div></>;
  if (!data) return (
    <>{Bar}<div className="mx-auto max-w-[1000px] px-5 pt-16 md:px-8" aria-busy="true">
      <div className="mx-auto h-10 w-80 animate-pulse rounded bg-active" />
      <div className="mt-12 grid gap-6 md:grid-cols-[1fr_1.3fr]"><div className="h-[380px] animate-pulse rounded-2xl bg-active/60" /><div className="h-[380px] animate-pulse rounded-2xl bg-active/60" /></div>
    </div></>
  );

  const pro = data.plan === "PRO";
  const price = interval === "yearly" ? 8 : 10;
  const manage = async () => { setBusy(true); try { window.location.assign((await billingApi.portal(slug)).url); } catch (e) { setErr(toFailure(e).message); setBusy(false); } };

  return (
    <>
      {Bar}
      <div className="mx-auto max-w-[1000px] px-5 pb-24 pt-14 md:px-8">
        <h1 className="text-center text-[30px] font-semibold tracking-tight text-fg">One plan that grows with you</h1>
        <p className={`mx-auto mt-3 max-w-xl text-center text-[15px] ${MUTED}`}>{pro ? `You are on Pro${data.interval ? `, billed ${data.interval}` : ""}.` : "You are on the Free plan. Upgrade when your team needs more."}</p>

        <div className="mt-12 grid gap-6 md:grid-cols-[1fr_1.3fr]">
          <section className="rounded-2xl border border-line p-8">
            <PlanMark nodes={1} />
            <h2 className="mt-6 text-[22px] font-semibold text-fg">Free</h2>
            <p className={`mt-1 text-[14px] ${MUTED}`}>{pro ? "What you had before" : "Your current plan"}</p>
            <p className="mt-6 text-[34px] font-semibold text-fg">$0</p>
            <ul className="mt-6 space-y-3 border-t border-line pt-6">{FREE_FEATURES.map((f) => <li key={f} className="flex gap-3 text-[14.5px] text-fg"><Check size={16} strokeWidth={2.4} className="mt-0.5 shrink-0 text-[#909898]" />{f}</li>)}</ul>
          </section>

          <section className="rounded-2xl border border-[#5C9AEA]/60 p-8">
            <div className="flex items-start justify-between gap-4">
              <PlanMark nodes={3} />
              {!pro && (
                <div role="radiogroup" aria-label="Billing period" className="flex rounded-full bg-[var(--tab-bg)] p-1 text-[13.5px]">
                  {(["monthly", "yearly"] as const).map((i) => <button key={i} type="button" role="radio" aria-checked={interval === i} onClick={() => setInterval(i)} className={`rounded-full px-4 py-1.5 font-medium transition-colors ${interval === i ? "bg-[var(--tab-active)] text-fg" : MUTED}`}>{i === "monthly" ? "Monthly" : "Yearly"}{i === "yearly" && <span className="ml-1.5 text-[#5C9AEA]">Save 20%</span>}</button>)}
                </div>
              )}
            </div>
            <h2 className="mt-6 text-[22px] font-semibold text-fg">Pro</h2>
            <p className={`mt-1 text-[14px] ${MUTED}`}>For teams that run on proof and approval</p>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-[38px] font-semibold text-fg">${price}</span><span className={`text-[14px] ${MUTED}`}>per month{interval === "yearly" && " · billed yearly ($96)"}</span></p>

            {pro ? (
              <div className="mt-6">
                <p className={`text-[14px] ${MUTED}`}>{data.cancelAtPeriodEnd ? `Ends on ${date(data.periodEnd)}.` : `Renews on ${date(data.periodEnd)}.`}{data.status === "past_due" && <span className="text-[#C98D51]"> Your last payment failed. Update your card.</span>}</p>
                {data.isAdmin ? <button type="button" disabled={busy} onClick={manage} className="btn-solid mt-4">{busy ? "Opening…" : "Manage subscription"}</button> : <p className={`mt-4 text-[14px] ${MUTED}`}>Only an admin can change billing.</p>}
              </div>
            ) : data.isAdmin ? (
              data.configured ? <Link href={`/${slug}/billing/checkout?interval=${interval}`} className="btn-solid mt-6 !h-12 !text-[16px]">Get Pro</Link> : <p className="mt-6 text-[14px] text-[#C98D51]">Billing is not set up on this server yet.</p>
            ) : <p className={`mt-6 text-[14px] ${MUTED}`}>Ask a workspace admin to upgrade.</p>}
            {!pro && <p className={`mt-3 text-[12.5px] ${MUTED}`}>Cancel anytime. Taxes may apply.</p>}
            {err && <p role="alert" className="mt-3 text-[13.5px] text-[#DE6E78]">{err}</p>}

            <div className="mt-7 border-t border-line pt-6">
              <p className={`mb-3 text-[13px] ${MUTED}`}>Everything in Free, plus:</p>
              <ul className="space-y-3">{PRO_FEATURES.map((f) => <li key={f} className="flex gap-3 text-[14.5px] text-fg"><Check size={16} strokeWidth={2.4} className="mt-0.5 shrink-0 text-[#5C9AEA]" />{f}</li>)}</ul>
              <p className={`mt-4 text-[12.5px] ${MUTED}`}>Pro allows up to 25 people and 5 managers (placeholder limits).</p>
            </div>
          </section>
        </div>
        <p className={`mt-8 text-center text-[13px] ${MUTED}`}>Seats in use: {data.seats.used} of {data.seats.max}</p>
      </div>
    </>
  );
}