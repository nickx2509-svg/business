"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { ArrowLeft, Info } from "lucide-react";
import GlassBar from "../Layout/GlassBar";
import { billingApi, useBilling } from "../../hook/billing/useBilling";
import { toFailure } from "../../lib/api/api-client";

const MUTED = "text-[#7F7A69]";
const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = pk ? loadStripe(pk) : null;
const COUNTRIES: [string, string][] = [["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["AE", "United Arab Emirates"], ["SG", "Singapore"], ["AU", "Australia"], ["CA", "Canada"], ["DE", "Germany"]];
const field = "h-11 w-full rounded-lg bg-[#2A2A2A] px-3.5 text-[14.5px] text-fg outline-none focus:ring-2 focus:ring-[#257DE0]";
const money = (minor: number | null | undefined, cur: string) => (minor == null ? "" : new Intl.NumberFormat(undefined, { style: "currency", currency: cur.toUpperCase(), maximumFractionDigits: 2 }).format(minor / 100));

function Pay({ slug, name, country, total, renew }: { slug: string; name: string; country: string; total: string; renew: string }) {
  const stripe = useStripe(), elements = useElements();
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || busy) return;
    if (name.trim().length < 2) return setErr("Enter your full name.");
    setBusy(true); setErr(null);
    const sub = await elements.submit();
    if (sub.error) { setErr(sub.error.message ?? "Check your payment details."); return setBusy(false); }
    const r = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/${slug}/billing/success`, payment_method_data: { billing_details: { name, address: { country, line1: "", line2: "", city: "", state: "", postal_code: "" } } } as never },
    });
    // on success the browser leaves for return_url. Reaching here means an error.
    if (r.error) setErr(r.error.message ?? "The payment did not go through.");
    setBusy(false);
  };

  return (
    <form onSubmit={submit} noValidate>
      <PaymentElement options={{ layout: "accordion", fields: { billingDetails: { name: "never", address: { country: "never" } } } }} />
      <div className="mt-5 flex gap-3 rounded-xl border border-line p-4 text-[13.5px] leading-5 text-[#B5B5B5]"><Info size={16} className="mt-0.5 shrink-0" /><p>Your subscription renews on {renew} at {total}. Cancel anytime from billing.</p></div>
      <label className="mt-5 flex cursor-pointer items-start gap-3 text-[13.5px] leading-5 text-[#B5B5B5]"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4" />I agree that ARGUS will charge the amount above now and on a recurring basis until I cancel.</label>
      {err && <p role="alert" className="mt-4 text-[13.5px] text-[#DE6E78]">{err}</p>}
      <button type="submit" disabled={!agree || !stripe || busy} className="btn-solid mt-5 !h-12 w-full !text-[16px]">{busy ? "Processing…" : "Subscribe"}</button>
    </form>
  );
}

export default function CheckoutPage({ slug }: { slug: string }) {
  const router = useRouter();
  const q = useSearchParams();
  const { data } = useBilling();
  const [interval, setIntervalV] = useState<"monthly" | "yearly">(q.get("interval") === "monthly" ? "monthly" : "yearly");
  const [currency, setCurrency] = useState<"usd" | "inr">("usd");
  const [name, setName] = useState("");
  const [country, setCountry] = useState("IN");
  const [secret, setSecret] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { // when billing loads: non-admins and people already on Pro leave
    if (data && (!data.isAdmin || data.plan === "PRO")) router.replace(`/${slug}/billing`);
    if (data && !data.currencies.usd && data.currencies.inr) setCurrency("inr");
  }, [data, router, slug]);

  /* a new payment is prepared whenever the period or currency changes. The old one is cancelled by the server. */
  useEffect(() => {
    if (!data?.isAdmin || data.plan === "PRO") return;
    let stale = false;
    setSecret(null); setErr(null);
    billingApi.subscribe(interval, currency).then((r) => !stale && setSecret(r.clientSecret)).catch((e) => !stale && setErr(toFailure(e).message));
    return () => { stale = true; };
  }, [interval, currency, data?.isAdmin, data?.plan]);

  const cents = (i: "monthly" | "yearly") => (currency === "usd" ? (i === "monthly" ? 1000 : 9600) : data?.amounts[`inr.${i}`] ?? null);
  const total = money(cents(interval), currency);
  const renew = useMemo(() => { const d = new Date(); if (interval === "yearly") d.setFullYear(d.getFullYear() + 1); else d.setMonth(d.getMonth() + 1); return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric" }).format(d); }, [interval]);
  const options = useMemo(() => secret ? ({ clientSecret: secret, appearance: { theme: "night" as const, variables: { colorPrimary: "#5C9AEA", colorBackground: "#2A2A2A", colorText: "#EDEDED", colorDanger: "#DE6E78", borderRadius: "10px", fontFamily: "Hanken Grotesk, system-ui, sans-serif" } } }) : null, [secret]);

  const card = (i: "monthly" | "yearly") => {
    const on = interval === i;
    return (
      <button key={i} type="button" role="radio" aria-checked={on} onClick={() => setIntervalV(i)} className={`rounded-xl border p-5 text-left transition-colors ${on ? "border-[#5C9AEA] bg-[#5C9AEA]/10" : "border-line hover:bg-hover"}`}>
        <span className="flex items-center justify-between"><span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${on ? "border-[#5C9AEA]" : "border-[#5A5D61]"}`}>{on && <i className="h-2 w-2 rounded-full bg-[#5C9AEA]" />}</span>{i === "yearly" && <span className="rounded-md bg-[#5C9AEA]/15 px-2 py-0.5 text-[12px] font-medium text-[#5C9AEA]">Save 20%</span>}</span>
        <span className="mt-4 block text-[15px] font-medium text-fg">{i === "monthly" ? "Pro monthly" : "Pro yearly"}</span>
        <span className="mt-1 block text-[14px] text-[#B5B5B5]">{money(cents(i), currency)}</span>
        <span className={`mt-1 block text-[13px] ${MUTED}`}>Billed {i === "monthly" ? "monthly" : "yearly"}</span>
      </button>
    );
  };

  return (
    <>
      <GlassBar><div className="flex h-14 items-center gap-3 px-4 md:px-6"><button type="button" onClick={() => router.push(`/${slug}/billing`)} aria-label="Back" className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg`}><ArrowLeft size={19} /></button></div></GlassBar>
      <div className="mx-auto max-w-[1060px] px-5 pb-24 pt-10 md:px-8">
        <h1 className="text-[26px] font-semibold tracking-tight text-fg">Configure your plan</h1>
        {!data ? <div className="mt-10 grid gap-10 md:grid-cols-2" aria-busy="true"><div className="h-80 animate-pulse rounded-xl bg-active/60" /><div className="h-96 animate-pulse rounded-2xl bg-active/60" /></div> : (
          <div className="mt-10 grid gap-12 md:grid-cols-[1fr_1fr]">
            <div>
              <div role="radiogroup" aria-label="Billing period" className="grid grid-cols-2 gap-3">{card("monthly")}{card("yearly")}</div>
              {data.currencies.usd && data.currencies.inr && (
                <div className="mt-5 flex items-center gap-3 text-[13.5px]"><span className={MUTED}>Pay in</span>
                  <div role="radiogroup" aria-label="Currency" className="flex rounded-full bg-[var(--tab-bg)] p-1">{(["usd", "inr"] as const).map((c) => <button key={c} type="button" role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)} className={`rounded-full px-4 py-1.5 font-medium ${currency === c ? "bg-[var(--tab-active)] text-fg" : MUTED}`}>{c.toUpperCase()}</button>)}</div>
                  <span className={MUTED}>{currency === "inr" ? "UPI is available in INR" : ""}</span></div>
              )}
              <h2 className="mb-4 mt-10 text-[16px] font-semibold text-fg">Billing information</h2>
              <label htmlFor="bn" className="mb-1.5 block text-[13.5px] text-fg">Full name</label>
              <input id="bn" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} />
              <label htmlFor="bc" className="mb-1.5 mt-5 block text-[13.5px] text-fg">Country or region</label>
              <select id="bc" value={country} onChange={(e) => setCountry(e.target.value)} className={field}>{COUNTRIES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
              <p className={`mt-6 text-[12.5px] leading-5 ${MUTED}`}>Pay with card, Google Pay, or UPI (UPI ID, QR code, PhonePe and Google Pay apps). You see the methods your region supports.</p>
            </div>

            <section className="h-fit rounded-2xl border border-line p-8">
              <h2 className="text-[24px] font-semibold text-fg">Pro plan</h2>
              <dl className="mt-5 space-y-3 text-[14.5px]">
                <div className="flex justify-between"><dt className={MUTED}>Pro {interval}</dt><dd className="text-fg">{total}</dd></div>
                <div className="flex justify-between border-t border-line pt-4 text-[16px] font-medium"><dt className="text-fg">Total due today</dt><dd className="text-fg">{total}</dd></div>
              </dl>
              <p className={`mt-2 text-[12.5px] ${MUTED}`}>Taxes are calculated by your payment provider where required.</p>
              <div className="mt-6 min-h-[200px]">
                {err ? <p role="alert" className="text-[14px] text-[#DE6E78]">{err}</p>
                  : !stripePromise ? <p className="text-[14px] text-[#C98D51]">The publishable Stripe key is missing.</p>
                  : !options ? <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-active/60" />)}</div>
                  : <Elements key={secret} stripe={stripePromise} options={options}><Pay slug={slug} name={name} country={country} total={total} renew={renew} /></Elements>}
              </div>
            </section>
          </div>
        )}
      </div>
    </>
  );
}