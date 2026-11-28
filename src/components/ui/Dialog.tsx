"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, X } from "lucide-react";

const W = { sm: "max-w-[400px]", md: "max-w-[520px]", lg: "max-w-[640px]" };
const RED = "#E5606A";

export const inputCls = (bad?: boolean) =>
  `h-10 w-full rounded-lg border bg-[#3A3A3A] px-3 text-[14.5px] text-white outline-none transition-colors placeholder:text-[#8A8678] focus:border-[#257DE0] focus:ring-1 focus:ring-[#257DE0] ${bad ? "border-[#E5484D]" : "border-[#474747]"}`;
export const areaCls = (bad?: boolean) => `${inputCls(bad)} h-auto min-h-[96px] resize-none py-2.5 leading-6`;

/* Shell only: overlay, centred window, Escape, scroll lock. Used by every window in the app. */
export function Dialog({ label, title, onClose, size = "md", children }: { label: string; title?: string; onClose: () => void; size?: keyof typeof W; children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setOn(true);
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [onClose]);
  useEffect(() => { if (on) box.current?.querySelector<HTMLElement>("input,textarea,select,button[type=submit]")?.focus(); }, [on]);
  if (!on) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />
      <div ref={box} role="dialog" aria-modal="true" aria-label={label} className={`relative flex max-h-[calc(100dvh-2rem)] w-full ${W[size]} flex-col overflow-hidden rounded-2xl bg-[#303030] shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)]`}>
        {title && (
          <div className="flex shrink-0 items-center px-6 pb-2 pt-5">
            <h2 className="flex-1 text-[16px] font-semibold text-[#EDEDED]">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex h-8 w-8 items-center justify-center rounded-lg text-[#B5B5B5] transition-colors hover:bg-[#4A4A4A] hover:text-white"><X size={18} /></button>
          </div>
        )}
        {children}
      </div>
    </div>, document.body);
}

export function Field({ label, error, hint, htmlFor, children }: { label: string; error?: string | null; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-[14px] font-semibold text-[#EDEDED]">{label}</label>
      {children}
      {error ? <p role="alert" className="mt-2 flex items-center gap-2 text-[13.5px]" style={{ color: RED }}><AlertCircle size={16} className="shrink-0" />{error}</p>
        : hint ? <p className="mt-2 text-[13px] text-[#9A9688]">{hint}</p> : null}
    </div>
  );
}

export const cancelBtn = "h-9 rounded-lg bg-[#4A4A4A] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#5A5A5A]";
export const saveBtn = "h-9 rounded-lg bg-[#EFEFEF] px-4 text-[14px] font-semibold text-[#1F1F1F] transition-colors hover:bg-[#D7D7D7] disabled:opacity-45";

/* The standard edit / create window: title, fields, Cancel and Save */
export function DialogForm({ title, onClose, onSubmit, submit = "Save", busy, error, size, footerNote, children }: {
  title: string; onClose: () => void; onSubmit: () => void | Promise<void>; submit?: string; busy?: boolean; error?: string | null; size?: keyof typeof W; footerNote?: string; children: React.ReactNode;
}) {
  return (
    <Dialog label={title} title={title} onClose={onClose} size={size}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); if (!busy) onSubmit(); }} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 pb-2 pt-3">{children}{error && <p role="alert" className="flex items-center gap-2 text-[13.5px]" style={{ color: RED }}><AlertCircle size={16} />{error}</p>}</div>
        <div className="flex shrink-0 items-center gap-2.5 px-6 py-5">
          {footerNote && <p className="min-w-0 flex-1 truncate text-[13px] text-[#9A9688]">{footerNote}</p>}
          <span className="flex-1" />
          <button type="button" onClick={onClose} className={cancelBtn}>Cancel</button>
          <button type="submit" disabled={busy} className={saveBtn}>{busy ? "Saving…" : submit}</button>
        </div>
      </form>
    </Dialog>
  );
}

export function Switch({ on, onChange, label, text }: { on: boolean; onChange: (v: boolean) => void; label: string; text?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center gap-4 text-left">
      <span className="min-w-0 flex-1"><span className="block text-[14px] font-semibold text-[#EDEDED]">{label}</span>{text && <span className="block text-[13px] text-[#9A9688]">{text}</span>}</span>
      <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-[#70B8FE]" : "bg-[#4F4F4F]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${on ? "left-6" : "left-1"}`} /></span>
    </button>
  );
}