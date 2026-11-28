"use client";
import { useState } from "react";
import { PageHead, Section, muted } from "../../../components/marketing/ui";
import { post, toFailure } from "../../../lib/api/api-client";

const f = "h-[52px] w-full rounded-xl border border-[#E3E5E8] bg-transparent px-4 text-[17px] font-medium text-[#2A2A2A] outline-none focus:border-[#459FF1] dark:border-white/20 dark:text-[#F2F3F4]";

export default function Page() {
  const [v, setV] = useState({ name: "", email: "", company: "", size: "", message: "" });
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState<string | null>(null);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setState("busy"); setErr(null); try { await post("/api/contact", v); setState("done"); } catch (x) { setErr(toFailure(x).message); setState("idle"); } };

  return (
    <>
      <PageHead label="Contact sales" title="Tell us about your team." text="We will reply by email. Use this for plans, security questions or single sign-on." />
      <Section>
        {state === "done" ? <p className="mk-serif text-[32px] text-[#2A2A2A] dark:text-[#F2F3F4]">Thank you. We will be in touch.</p> : (
          <form onSubmit={submit} noValidate className="mx-auto max-w-[640px] space-y-5">
            <input value={v.name} onChange={set("name")} placeholder="Full name" aria-label="Full name" className={f} />
            <input value={v.email} onChange={set("email")} placeholder="Work email" aria-label="Work email" type="email" className={f} />
            <input value={v.company} onChange={set("company")} placeholder="Company" aria-label="Company" className={f} />
            <select value={v.size} onChange={set("size")} aria-label="Team size" className={f}><option value="">Team size</option>{["1-10", "11-50", "51-200", "201-1000", "1000+"].map((s) => <option key={s} value={s}>{s}</option>)}</select>
            <textarea value={v.message} onChange={set("message")} placeholder="What do you need?" aria-label="Message" rows={5} className={`${f} h-auto py-3`} />
            {err && <p role="alert" className="text-[15px] text-[#DE6E78]">{err}</p>}
            <button type="submit" disabled={state === "busy"} className="h-14 rounded-full bg-[#2A2A2A] px-9 text-[18px] font-semibold text-white hover:bg-black disabled:opacity-60 dark:bg-white dark:text-[#2A2A2A]">{state === "busy" ? "Sending…" : "Send"}</button>
            <p className={`text-[14px] ${muted}`}>We use your details only to answer you.</p>
          </form>
        )}
      </Section>
    </>
  );
}