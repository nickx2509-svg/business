"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Pencil,
  Users2,
  UserCog,
  SlidersHorizontal,
  PauseCircle,
  CheckCircle2,
  Archive,
  Sparkles,
  Activity,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   ProjectActionsMenu
   The ⋮ menu for a single project row. Renders through a
   portal so it is never clipped by the card's rounded/overflow
   container, and positions itself against the trigger button.
───────────────────────────────────────────────────────── */

export type ProjectMenuAction =
  | "edit"
  | "manageMembers"
  | "assign-manager"
  | "change-priority"
  | "hold"
  | "complete"
  | "archive"
  | "ai-insights"
  | "view-activity";

interface MenuItemDef {
  action: ProjectMenuAction;
  label: string;
  icon: React.ReactNode;
  tone?: "danger";
}

const GROUPS: MenuItemDef[][] = [
  [
    { action: "edit", label: "Edit Project", icon: <Pencil size={14} /> },
    {
      action: "manageMembers",
      label: "Manage Members",
      icon: <Users2 size={14} />,
    },
    {
      action: "assign-manager",
      label: "Assign Manager",
      icon: <UserCog size={14} />,
    },
    {
      action: "change-priority",
      label: "Change Priority",
      icon: <SlidersHorizontal size={14} />,
    },
  ],
  [
    {
      action: "hold",
      label: "Put Project on Hold",
      icon: <PauseCircle size={14} />,
    },
    {
      action: "complete",
      label: "Complete Project",
      icon: <CheckCircle2 size={14} />,
    },
    {
      action: "archive",
      label: "Archive Project",
      icon: <Archive size={14} />,
      tone: "danger",
    },
  ],
  [
    {
      action: "ai-insights",
      label: "AI Insights",
      icon: <Sparkles size={14} />,
    },
    {
      action: "view-activity",
      label: "View Activity",
      icon: <Activity size={14} />,
    },
  ],
];

interface ProjectActionsMenuProps {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement>;
  onSelect: (action: ProjectMenuAction) => void;
  onClose: () => void;
}

function MenuRow({
  item,
  onSelect,
}: {
  item: MenuItemDef;
  onSelect: (a: ProjectMenuAction) => void;
}) {
  const [hover, setHover] = useState(false);
  const dangerColor = "#C97B76";
  const neutralColor = "#C2BDB6";

  return (
    <button
      role="menuitem"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => onSelect(item.action)}
      className="w-full flex items-center gap-2.5 px-3 h-[32px] rounded-[8px] text-[12.5px] font-medium transition-colors duration-100 text-left"
      style={{
        background: hover
          ? item.tone === "danger"
            ? "rgba(201,123,118,0.08)"
            : "#242220"
          : "transparent",
        color: hover
          ? item.tone === "danger"
            ? dangerColor
            : neutralColor
          : "#8A8780",
      }}
    >
      <span
        style={{
          color: hover
            ? item.tone === "danger"
              ? dangerColor
              : "#9C9689"
            : "#56534D",
        }}
      >
        {item.icon}
      </span>
      {item.label}
    </button>
  );
}

function ProjectActionsMenu({
  open,
  anchorRef,
  onSelect,
  onClose,
}: ProjectActionsMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null
  );

  const MENU_WIDTH = 216;

const reposition = () => {
  const anchor = anchorRef.current;
  if (!anchor) return;

  const rect = anchor.getBoundingClientRect();

  // Approximate height of the complete menu.
  // Increase this if your menu becomes taller.
  const MENU_HEIGHT = 360;
  const GAP = 6;
  const VIEWPORT_PADDING = 8;

  const top = Math.max(
    VIEWPORT_PADDING,
    rect.top - MENU_HEIGHT - GAP
  );

  const left = Math.min(
    Math.max(
      rect.right - MENU_WIDTH,
      VIEWPORT_PADDING
    ),
    window.innerWidth - MENU_WIDTH - VIEWPORT_PADDING
  );

  setCoords({
    top,
    left,
  });
};

  useLayoutEffect(() => {
    if (!open) return;
    reposition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onScrollOrResize = () => reposition();
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        anchorRef.current &&
        !anchorRef.current.contains(target)
      ) {
        onClose();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || !coords) return null;

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      className="font-sans fixed z-[999] rounded-[12px] py-1.5 px-1.5"
      style={{
        top: coords.top,
        left: coords.left,
        width: MENU_WIDTH,
        background: "#201E1D",
        border: "1px solid #323230",
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
      }}
    >
      {GROUPS.map((group, gi) => (
        <React.Fragment key={gi}>
          {gi > 0 && <div className="h-[1px] bg-[#2C2C2B] my-1.5" />}
          <div className="flex flex-col gap-[1px]">
            {group.map((item) => (
              <MenuRow
                key={item.action}
                item={item}
                onSelect={(a) => {
                  onSelect(a);
                  onClose();
                }}
              />
            ))}
          </div>
        </React.Fragment>
      ))}
    </div>,
    document.body
  );
}

export default ProjectActionsMenu;