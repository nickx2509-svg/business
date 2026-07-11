// components/common/EditModal.tsx

"use client";

import React, { useEffect, useRef, useState } from "react";

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  anchorEl: HTMLElement | null;
  title: string;
  formId: string;
  isSaving: boolean;
  errorMessage?: string | null;
  children: React.ReactNode;
}

const MODAL_WIDTH = 440; // was 380
const MODAL_MAX_HEIGHT = 560; // was 460
const GAP = 8;

export default function EditModal({
  isOpen,
  onClose,
  anchorEl,
  title,
  formId,
  isSaving,
  errorMessage,
  children,
}: EditModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!isOpen || !anchorEl) return;

    const compute = () => {
      const rect = anchorEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let left = rect.right + GAP;
      if (left + MODAL_WIDTH > vw - GAP) left = rect.left - MODAL_WIDTH - GAP;
      left = Math.max(GAP, Math.min(left, vw - MODAL_WIDTH - GAP));

      let top = rect.top;
      if (top + MODAL_MAX_HEIGHT > vh - GAP) {
        top = Math.max(GAP, vh - MODAL_MAX_HEIGHT - GAP);
      }
      setPos({ top, left });
    };

    compute();
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", compute, true);
    return () => {
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", compute, true);
    };
  }, [anchorEl, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleClick(e: MouseEvent) {
      if (
        modalRef.current &&
        !modalRef.current.contains(e.target as Node) &&
        anchorEl &&
        !anchorEl.contains(e.target as Node)
      ) {
        onClose();
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, anchorEl, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      style={{ top: pos.top, left: pos.left, width: MODAL_WIDTH }}
      className="fixed z-50 flex flex-col rounded-md border border-[#3a3937] bg-[#282725] text-sm text-gray-200"
    >
      <div className="flex items-center justify-between border-b border-[#3a3937] px-5 py-3.5">
        <h2 className="text-[14px] font-medium text-[#95BAE5]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded px-1.5 py-0.5 text-gray-400 hover:bg-[#29333C] hover:text-gray-100"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <div className="max-h-[440px] overflow-y-auto px-5 py-4">
        {errorMessage && (
          <div className="mb-3 rounded border border-[#D97757]/40 bg-[#D97757]/10 px-3 py-2 text-xs text-[#D97757]">
            {errorMessage}
          </div>
        )}
        {children}
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[#3a3937] px-5 py-3.5">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          className="rounded px-3.5 py-1.5 text-xs text-gray-300 hover:bg-[#29333C] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          form={formId}
          disabled={isSaving}
          className="flex items-center gap-2 rounded bg-[#D97757] px-3.5 py-1.5 text-xs font-medium text-[#282725] hover:bg-[#c9694c] disabled:opacity-60"
        >
          {isSaving && (
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#282725] border-t-transparent" />
          )}
          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}
