"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { X } from "lucide-react";
import { useBilling } from "../../hook/billing/useBilling";

const KEY = "argus-plan-hidden-until";
const DAYS = 7;

/* Free plan · Upgrade ✕   Colours: #111111, #909898, #5C9AEA */
export default function PlanPill() {
  const { workspace: slug } = useParams<{ workspace: string }>();
  const { data } = useBilling();
  const [hidden, setHidden] = useState(true); // starts hidden so a dismissed pill never flashes

  useEffect(() => {
    try { setHidden(Number(localStorage.getItem(KEY) ?? 0) > Date.now()); } catch { setHidden(false); }
  }, []);

  if (!data) return null;
  const free = data.plan === "FREE";
  if (free && hidden) return null;

  const dismiss = () => {
    try { localStorage.setItem(KEY, String(Date.now() + DAYS * 864e5)); } catch { /* storage blocked */ }
    setHidden(true);
  };

  return (
    <div className="flex h-9 items-center gap-2.5 rounded-full bg-[#111111] pl-4 pr-1.5 text-[13.5px]" aria-label={free ? "Free plan" : "Pro plan"}>
      <span className="text-[#909898]">{free ? "Free plan" : data.plan === "PRO" ? "Pro plan" : "Enterprise"}</span>
      {data.isAdmin && (
        <>
          <i className="h-1 w-1 rounded-full bg-[#909898]" />
          <Link href={`/${slug}/billing`} className="font-medium text-[#5C9AEA] transition-opacity hover:opacity-80">{free ? "Upgrade" : "Billing"}</Link>
        </>
      )}
      {free && !data.isAdmin && <span className="pr-1.5 text-[#909898]">Ask an admin to upgrade</span>}
      {free ? (
        <button type="button" onClick={dismiss} aria-label="Hide for 7 days" title="Hide for 7 days" className="flex h-6 w-6 items-center justify-center rounded-full text-[#909898] transition-colors hover:bg-white/10 hover:text-white"><X size={13} strokeWidth={2.4} /></button>
      ) : <span className="w-2.5" />}
    </div>
  );
}