"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { getActions, type Action, type Actor } from "./taskFlow";
import { STATUS_META, type Task } from "./tasksData";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DANGER, MENU_ITEM, MENU_LABEL, MENU_PANEL } from "../Layout/menuStyles";

type Props = {
  task: Task;
  actor: Actor;
  onAction: (a: Action) => void; // quick change, done right here
  onOpen: () => void;            // needs proof or a note, so open the task window
};

export default function StatusMenu({ task, actor, onAction, onOpen }: Props) {
  const { open, setOpen, ref } = useDropdown();
  const btn = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const actions = getActions(task, actor);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open, setOpen]);

  if (actions.length === 0) return <StatusBadge status={task.status} />;

  const toggle = () => {
    if (!open && btn.current) {
      const r = btn.current.getBoundingClientRect();
      const height = actions.length * 36 + 52;
      const top = r.bottom + height > window.innerHeight ? r.top - height - 6 : r.bottom + 6;
      setPos({ top, left: r.left });
    }
    setOpen((v) => !v);
  };

  return (
    <div ref={ref} onClick={(e) => e.stopPropagation()} className="inline-block">
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Change status"
        className="group flex items-center gap-1 rounded-md pr-1 transition-colors duration-100 hover:bg-hover"
      >
        <StatusBadge status={task.status} />
        <ChevronDown
          size={13}
          strokeWidth={1.7}
          className="text-fg-muted opacity-0 transition-opacity duration-100 group-hover:opacity-100"
        />
      </button>

      {open && (
        <div
          role="menu"
          style={{ top: pos.top, left: pos.left }}
          className={`fixed z-[55] w-60 ${MENU_PANEL}`}
        >
          <p className={MENU_LABEL}>Move to</p>
          {actions.map((a) => {
            const quick = !a.needsProof && !a.needsNote;
            return (
              <button
                key={a.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  if (quick) onAction(a);
                  else onOpen();
                }}
                className={a.tone === "danger" ? MENU_DANGER : MENU_ITEM}
              >
                <span className="flex-1 text-left">{a.label}</span>
                <span className="text-[11.5px] text-[#7E7E7E]">
                  {quick ? STATUS_META[a.to].label : "Opens task"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}