// components/employee/focus/FloatingFocusWidget.tsx
//
// Top-level container. Owns collapsed state + mount-guard, wires the drag
// hook to the DOM, and swaps between the collapsed pill and the full card.
// Returns null whenever there is no focused task — the single rule the
// whole feature is built around.

"use client";

import { useCallback, useEffect, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Circle, Play } from "lucide-react";

import FocusWidgetCard from "./FocusWidgetCard";
import { useCurrentFocusTask } from "../../../hook/employee/useCurrentFocusTask";
import { useDraggableWidget } from "../../../hook/employee/useDraggableWidget";

const COLLAPSE_STORAGE_KEY = "ffw:collapsed";

function FloatingFocusWidget() {
  const { task, hasFocusedTask, pauseFocus, resumeFocus, submitProof } =
    useCurrentFocusTask();
  const {
    containerRef,
    anchor,
    ready,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  } = useDraggableWidget();

  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(COLLAPSE_STORAGE_KEY);
    setCollapsed(saved === "true");
    setMounted(true);
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  // Collapsed pill is both draggable AND clickable — a pointerup that never
  // moved past the 3px threshold counts as a click and expands the widget.
  const handleCollapsedPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const wasClick = onPointerUp(event);
      if (wasClick) toggleCollapsed();
    },
    [onPointerUp, toggleCollapsed],
  );

  if (!hasFocusedTask || !task || !mounted || !ready) return null;

  return (
    <div
      ref={containerRef}
      className="fixed z-[9999]"
      style={{ right: anchor.right, bottom: anchor.bottom }}
    >
      {collapsed ? (
        <div
          key="collapsed"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={handleCollapsedPointerUp}
          className="ffw-pop flex cursor-grab select-none items-center gap-2 rounded-full px-3.5 h-[38px] active:cursor-grabbing"
          style={{
            backgroundColor: "#2C2C2B",
            border: "1px solid #3A3938",
            boxShadow: "0 6px 18px rgba(0,0,0,0.28)",
          }}
        >
          <Play size={12} className="text-[#92B7E0]" fill="#92B7E0" />
          <span className="max-w-[140px] truncate text-[12px] font-medium text-[#EDEAE2]">
            {task.title}
          </span>
          <Circle size={6} fill="#6F9C77" stroke="none" />
        </div>
      ) : (
        <div key="expanded" className="ffw-pop">
          <FocusWidgetCard
            task={task}
            onCollapse={toggleCollapsed}
            onPause={pauseFocus}
            onResume={resumeFocus}
            onSubmitProof={submitProof}
            dragHandleProps={{ onPointerDown, onPointerMove, onPointerUp }}
          />
        </div>
      )}

      <style jsx global>{`
        @keyframes ffwPop {
          from {
            opacity: 0;
            transform: scale(0.94);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .ffw-pop {
          animation: ffwPop 120ms cubic-bezier(0.16, 1, 0.3, 1);
          transform-origin: bottom right;
        }
      `}</style>
    </div>
  );
}

export default FloatingFocusWidget;
