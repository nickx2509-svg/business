"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useBilling } from "../../hook/billing/useBilling";

export default function SuccessPage({ slug }: { slug: string }) {
  const { data, reload } = useBilling();
  const [tries, setTries] = useState(0);
  const pro = data?.plan === "PRO";
  useEffect(() => { if (pro || tries >= 20) return; const t = setTimeout(() => { reload(); setTries((n) => n + 1); }, 2000); return () => clearTimeout(t); }, [pro, tries, reload]);
  return (
    <div className="mx-auto max-w-md px-5 pt-32 text-center">
      <h1 className="text-[26px] font-semibold text-fg">{pro ? "You are on Pro" : tries >= 20 ? "Payment received" : "Confirming your payment…"}</h1>
      <p className="mt-3 text-[15px] leading-6 text-[#7F7A69]">{pro ? "Your new limits are active." : tries >= 20 ? "Your plan will update in a moment. If it does not, refresh this page or contact support." : "This usually takes a few seconds."}</p>
      <Link href={`/${slug}`} className="btn-solid mt-8 inline-flex">Back to Home</Link>
    </div>
  );
}