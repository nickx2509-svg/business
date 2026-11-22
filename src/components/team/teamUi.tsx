"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { ROLE_LABEL, type Role } from "./teamData";

export const initial = (s: string) => (Array.from(s.trim())[0] ?? "?").toUpperCase();

export const field =
  "w-full rounded-lg border border-line-strong bg-surface px-3 text-[13.5px] text-fg outline-none transition-colors duration-100 placeholder:text-fg-disabled focus:border-fg-muted";

export function useEsc(onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
}

export function Avatar({
  name,
  size = 32,
  online,
}: {
  name: string;
  size?: number;
  online?: boolean;
}) {
  const dot = Math.max(8, Math.round(size * 0.3));
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span
        className="flex h-full w-full items-center justify-center rounded-full bg-active font-medium text-fg"
        style={{ fontSize: Math.max(10, Math.round(size * 0.38)) }}
      >
        {initial(name)}
      </span>
      {online !== undefined && (
        <span
          role="img"
          aria-label={online ? "Online" : "Offline"}
          style={{ width: dot, height: dot }}
          className={`absolute -bottom-px -right-px rounded-full border-2 border-surface ${
            online ? "bg-success" : "bg-line-strong"
          }`}
        />
      )}
    </span>
  );
}

export function AvatarStack({ names, max = 4, size = 26 }: { names: string[]; max?: number; size?: number }) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  if (names.length === 0) return <span className="text-[12.5px] text-fg-muted">No members</span>;
  return (
    <span className="flex items-center">
      {shown.map((n, i) => (
        <span
          key={`${n}-${i}`}
          style={{ width: size, height: size, fontSize: Math.round(size * 0.4), marginLeft: i === 0 ? 0 : -6 }}
          className="flex items-center justify-center rounded-full border-2 border-surface bg-active font-medium text-fg"
        >
          {initial(n)}
        </span>
      ))}
      {extra > 0 && (
        <span
          style={{ width: size, height: size, fontSize: Math.round(size * 0.38), marginLeft: -6 }}
          className="flex items-center justify-center rounded-full border-2 border-surface bg-inset text-fg-muted"
        >
          +{extra}
        </span>
      )}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const cls =
    role === "ADMIN"
      ? "bg-fg text-app"
      : role === "MANAGER"
        ? "border border-line-strong text-fg"
        : "bg-active text-fg-secondary";
  return (
    <span className={`inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ${cls}`}>
      {ROLE_LABEL[role]}
    </span>
  );
}

export function Drawer({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEsc(onClose);
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col border-l border-line bg-surface"
      >
        {children}
      </aside>
    </div>
  );
}

export function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      autoFocus
      aria-label="Close"
      className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
    >
      <X size={17} strokeWidth={1.6} />
    </button>
  );
}
const MODAL_W = { sm: "max-w-[480px]", md: "max-w-[620px]", lg: "max-w-[840px]" } as const;

export function Modal({
  label,
  onClose,
  children,
  size = "sm",
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: keyof typeof MODAL_W;
}) {
  useEsc(onClose);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`relative max-h-[90vh] w-full ${MODAL_W[size]} rounded-xl border border-line bg-raised ${
          size === "sm" ? "overflow-y-auto" : "flex flex-col overflow-hidden"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <h3 className="text-[12.5px] font-medium text-fg-secondary">{children}</h3>
      {right}
    </div>
  );
}