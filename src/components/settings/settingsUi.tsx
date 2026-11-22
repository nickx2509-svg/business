"use client";

import { useState } from "react";
import { Lock } from "lucide-react";

/* Bigger than the rest of the app on purpose: 15px body text, 40px controls */
export const input =
  "h-10 w-full rounded-lg border border-line-strong bg-inset px-3.5 text-[15px] text-fg outline-none transition-colors duration-100 placeholder:text-fg-disabled focus:border-fg-muted disabled:cursor-not-allowed disabled:opacity-60";
export const select =
  "h-10 rounded-lg border border-line-strong bg-inset px-3 text-[15px] text-fg outline-none transition-colors duration-100 focus:border-fg-muted disabled:cursor-not-allowed disabled:opacity-60";
export const btn =
  "h-10 rounded-lg border border-line-strong px-4 text-[14.5px] text-fg transition-colors duration-100 hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";
export const btnPrimary =
  "h-10 rounded-lg bg-fg px-4 text-[14.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40";
export const btnDanger =
  "h-10 rounded-lg border border-danger/40 px-4 text-[14.5px] font-medium text-danger transition-colors duration-100 hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

export function PageTitle({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-[24px] font-semibold tracking-tight text-fg">{title}</h2>
      {desc && <p className="mt-1.5 max-w-2xl text-[15px] leading-6 text-fg-muted">{desc}</p>}
    </div>
  );
}

export function Block({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 first-of-type:mt-0">
      <h3 className="text-[17px] font-semibold text-fg">{title}</h3>
      {desc && <p className="mt-1 max-w-2xl text-[14px] leading-5 text-fg-muted">{desc}</p>}
      <div className="mt-2">{children}</div>
    </section>
  );
}

export function Row({
  label,
  desc,
  children,
  locked,
  stack,
}: {
  label: string;
  desc?: string;
  children?: React.ReactNode;
  locked?: boolean;
  stack?: boolean;
}) {
  return (
    <div className={`border-b border-line py-4 ${stack ? "" : "flex items-center justify-between gap-6"}`}>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[15.5px] text-fg">
          {label}
          {locked && <Lock size={13} strokeWidth={1.8} className="text-fg-muted" aria-label="Locked" />}
        </p>
        {desc && <p className="mt-0.5 text-[13.5px] leading-5 text-fg-muted">{desc}</p>}
      </div>
      {children !== undefined && children !== null && <div className={stack ? "mt-3" : "shrink-0"}>{children}</div>}
    </div>
  );
}

export function Switch({
  on,
  onChange,
  label,
  disabled,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
        on ? "bg-fg" : "bg-active"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full transition-all duration-150 ${
          on ? "left-[22px] bg-app" : "left-0.5 bg-fg-muted"
        }`}
      />
    </button>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  disabled,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-0.5 rounded-lg bg-inset p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          disabled={disabled}
          onClick={() => onChange(o.id)}
          className={`h-9 rounded-md px-4 text-[14.5px] transition-colors duration-100 disabled:cursor-not-allowed ${
            value === o.id ? "bg-active font-medium text-fg" : "text-fg-muted hover:text-fg"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Select({
  value,
  onChange,
  options,
  label,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
  disabled?: boolean;
}) {
  return (
    <select aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${select} min-w-[180px]`}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/* Tracks a form: what is typed, what was saved, and whether they differ */
export function useForm<T extends Record<string, unknown>>(initial: T) {
  const [saved, setSaved] = useState(initial);
  const [v, setV] = useState(initial);
  const set = <K extends keyof T>(k: K, val: T[K]) => setV((c) => ({ ...c, [k]: val }));
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  return { v, set, dirty, save: () => setSaved(v), reset: () => setV(saved) };
}

export function SaveBar({
  dirty,
  onSave,
  onReset,
}: {
  dirty: boolean;
  onSave: () => void;
  onReset: () => void;
}) {
  if (!dirty) return null;
  return (
    <div className="sticky bottom-0 -mx-5 mt-8 flex items-center gap-3 border-t border-line bg-raised px-5 py-3.5 md:-mx-9 md:px-9">
      <p className="flex-1 text-[14px] text-fg-secondary">You have unsaved changes.</p>
      <button type="button" onClick={onReset} className={btn}>
        Discard
      </button>
      <button type="button" onClick={onSave} className={btnPrimary}>
        Save changes
      </button>
    </div>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center rounded-md bg-active px-2 text-[12.5px] font-medium text-fg-secondary">
      {children}
    </span>
  );
}