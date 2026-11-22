"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Loader2 } from "lucide-react";

/* ─────────────────────────────────────────────────────────
   ConfirmActionModal
   Generic "are you sure" confirmation, used for any project
   action that changes state (Hold / Complete / Archive, etc).
   Flat, muted, matches the card system — no bright fills.
───────────────────────────────────────────────────────── */

export type ConfirmTone = "neutral" | "caution" | "danger" | "positive";

interface ToneStyle {
  iconBg: string;
  iconBorder: string;
  iconColor: string;
  confirmBg: string;
  confirmBorder: string;
  confirmText: string;
  confirmBgHover: string;
}

const TONE_STYLES: Record<ConfirmTone, ToneStyle> = {
  neutral: {
    iconBg: "rgba(158,196,242,0.10)",
    iconBorder: "rgba(158,196,242,0.28)",
    iconColor: "#9EC4F2",
    confirmBg: "rgba(158,196,242,0.12)",
    confirmBgHover: "rgba(158,196,242,0.18)",
    confirmBorder: "rgba(158,196,242,0.32)",
    confirmText: "#9EC4F2",
  },
  positive: {
    iconBg: "rgba(111,163,131,0.10)",
    iconBorder: "rgba(111,163,131,0.28)",
    iconColor: "#6FA383",
    confirmBg: "rgba(111,163,131,0.12)",
    confirmBgHover: "rgba(111,163,131,0.18)",
    confirmBorder: "rgba(111,163,131,0.32)",
    confirmText: "#6FA383",
  },
  caution: {
    iconBg: "rgba(211,165,102,0.10)",
    iconBorder: "rgba(211,165,102,0.28)",
    iconColor: "#D3A566",
    confirmBg: "rgba(211,165,102,0.12)",
    confirmBgHover: "rgba(211,165,102,0.18)",
    confirmBorder: "rgba(211,165,102,0.32)",
    confirmText: "#D3A566",
  },
  danger: {
    iconBg: "rgba(201,123,118,0.10)",
    iconBorder: "rgba(201,123,118,0.28)",
    iconColor: "#C97B76",
    confirmBg: "rgba(201,123,118,0.12)",
    confirmBgHover: "rgba(201,123,118,0.18)",
    confirmBorder: "rgba(201,123,118,0.32)",
    confirmText: "#C97B76",
  },
};

export interface ConfirmActionModalProps {
  open: boolean;
  icon: React.ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmActionModal({
  open,
  icon,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "neutral",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmActionModalProps) {
  const ts = TONE_STYLES[tone];
  const [confirmHover, setConfirmHover] = React.useState(false);
  const [cancelHover, setCancelHover] = React.useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
      className="fixed inset-0 z-[1000] flex items-center justify-center px-4"
      style={{ background: "rgba(10,9,8,0.62)", backdropFilter: "blur(2px)" }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="font-sans w-full max-w-[400px] rounded-[16px] px-6 pt-5 pb-5"
        style={{ background: "#201E1D", border: "1px solid #323230" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className="w-[38px] h-[38px] rounded-[10px] flex items-center justify-center shrink-0"
            style={{
              background: ts.iconBg,
              border: `1px solid ${ts.iconBorder}`,
              color: ts.iconColor,
            }}
          >
            {icon}
          </div>
          <button
            aria-label="Close"
            onClick={() => !loading && onCancel()}
            className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center shrink-0 transition-colors duration-150"
            style={{ color: "#56534D" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#C2BDB6")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#56534D")}
          >
            <X size={15} />
          </button>
        </div>

        <h2
          id="confirm-modal-title"
          className="font-heading text-[16px] font-semibold text-[#EDEBE6] tracking-[-0.01em] mt-3.5"
        >
          {title}
        </h2>
        <p className="text-[13px] leading-relaxed text-[#8A8780] mt-1.5">
          {description}
        </p>

        <div className="flex items-center justify-end gap-2 mt-6">
          <button
            disabled={loading}
            onMouseEnter={() => setCancelHover(true)}
            onMouseLeave={() => setCancelHover(false)}
            onClick={onCancel}
            className="h-[34px] px-4 rounded-[9px] text-[12.5px] font-medium transition-colors duration-150 disabled:opacity-50"
            style={{
              background: cancelHover ? "#242220" : "#1C1A19",
              border: "1px solid #323230",
              color: "#C2BDB6",
            }}
          >
            {cancelLabel}
          </button>
          <button
            disabled={loading}
            onMouseEnter={() => setConfirmHover(true)}
            onMouseLeave={() => setConfirmHover(false)}
            onClick={onConfirm}
            className="h-[34px] px-4 rounded-[9px] text-[12.5px] font-semibold transition-colors duration-150 disabled:opacity-60 inline-flex items-center gap-1.5"
            style={{
              background: confirmHover ? ts.confirmBgHover : ts.confirmBg,
              border: `1px solid ${ts.confirmBorder}`,
              color: ts.confirmText,
            }}
          >
            {loading && <Loader2 size={13} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default ConfirmActionModal;