"use client";
import { useEffect, useState } from "react";

const KEY = "argus-consent";
type Pick = { analytics: boolean; marketing: boolean };

/* Future analytics code must read localStorage "argus-consent" first */
export default function CookieConsent() {
  const [show, setShow] = useState(false);
  const [custom, setCustom] = useState(false);
  const [p, setP] = useState<Pick>({ analytics: false, marketing: false });

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setShow(true); } catch { setShow(true); }
    const open = () => { setCustom(false); setShow(true); };
    window.addEventListener("argus-cookie-open", open);
    return () => window.removeEventListener("argus-cookie-open", open);
  }, []);

  const save = (v: Pick) => {
    try { localStorage.setItem(KEY, JSON.stringify({ necessary: true, ...v, at: new Date().toISOString() })); } catch { /* blocked */ }
    window.dispatchEvent(new Event("argus-consent"));
    setShow(false);
  };
  if (!show) return null;

  const row = (k: keyof Pick, label: string, d: string) => (
    <label className="flex items-start gap-3 border-t border-[#E3E5E8] py-3 dark:border-white/10">
      <input type="checkbox" checked={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.checked })} className="mt-1 h-4 w-4" />
      <span><span className="block text-[15px] font-semibold text-[#2A2A2A] dark:text-[#F2F3F4]">{label}</span><span className="block text-[13.5px] text-[#5F6368] dark:text-[#A3A6AA]">{d}</span></span>
    </label>
  );
  const out = "h-12 w-full rounded-xl border border-[#C8CACD] text-[16px] font-semibold text-[#2A2A2A] transition-colors hover:border-[#2A2A2A] dark:border-white/25 dark:text-[#F2F3F4] dark:hover:border-white";

  return (
    <div role="dialog" aria-label="Cookie settings" className="fixed bottom-5 right-5 z-[90] max-h-[calc(100dvh-2.5rem)] w-[min(430px,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-[#E3E5E8] bg-white p-7 shadow-[0_20px_60px_-20px_rgba(0,0,0,.5)] dark:border-white/15 dark:bg-[#1B1B1B]">
      <h2 className="mk-serif text-[26px] text-[#2A2A2A] dark:text-[#F2F3F4]">Cookie settings</h2>
      <p className="mk-long mt-3 text-[15.5px] leading-6 text-[#5F6368] dark:text-[#A3A6AA]">We use cookies to run the site and, if you agree, to understand how it is used. You choose.</p>
      {custom && (
        <div className="mt-4">
          <div className="flex items-start gap-3 pb-3"><input type="checkbox" checked disabled className="mt-1 h-4 w-4" /><span><span className="block text-[15px] font-semibold text-[#2A2A2A] dark:text-[#F2F3F4]">Necessary</span><span className="block text-[13.5px] text-[#5F6368] dark:text-[#A3A6AA]">Sign-in and security. Always on.</span></span></div>
          {row("analytics", "Analytics", "Helps us see which pages are useful.")}{row("marketing", "Marketing", "Measures campaigns.")}
        </div>
      )}
      <div className="mt-5 space-y-2.5">
        {custom ? <button type="button" onClick={() => save(p)} className="h-12 w-full rounded-xl bg-[#2A2A2A] text-[16px] font-semibold text-white dark:bg-white dark:text-[#2A2A2A]">Save my choices</button>
          : <button type="button" onClick={() => setCustom(true)} className={out}>Customize cookie settings</button>}
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={() => save({ analytics: false, marketing: false })} className={out}>Reject all</button>
          <button type="button" onClick={() => save({ analytics: true, marketing: true })} className="h-12 rounded-xl bg-[#2A2A2A] text-[16px] font-semibold text-white transition-colors hover:bg-black dark:bg-white dark:text-[#2A2A2A] dark:hover:bg-[#C8CACD]">Accept all</button>
        </div>
      </div>
    </div>
  );
}