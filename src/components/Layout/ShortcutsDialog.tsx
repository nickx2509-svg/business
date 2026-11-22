"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: "Ctrl K", label: "Search" },
  { keys: "C", label: "Create task" },
  { keys: "G then T", label: "Go to Tasks" },
  { keys: "G then M", label: "Go to Messenger" },
  { keys: "Esc", label: "Close menu or panel" },
  { keys: "?", label: "Show this list" },
];

export default function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Keyboard shortcuts"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl border border-white/10 bg-[#191919] p-4"
      >
        <div className="mb-3 flex items-center">
          <h2 className="flex-1 text-[14px] font-medium text-white">Keyboard shortcuts</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#8E8E8E] hover:bg-white/[0.07] hover:text-white"
          >
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>
        <ul className="space-y-0.5">
          {SHORTCUTS.map((s) => (
            <li key={s.keys} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
              <span className="flex-1 text-[13.5px] text-[#D2D2D2]">{s.label}</span>
              <kbd className="rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-sans text-[11.5px] text-[#B5B5B5]">
                {s.keys}
              </kbd>
            </li>
          ))}
        </ul>
        <p className="mt-3 px-2 text-[12px] text-[#7E7E7E]">
          Some shortcuts are not active yet. They arrive with the pages they belong to.
        </p>
      </div>
    </div>
  );
}