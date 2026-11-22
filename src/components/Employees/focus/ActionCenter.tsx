// components/focus/ActionCenter.tsx
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  Zap,
  Minus,
  GripVertical,
  ClipboardCheck,
  Users,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronRight,
  Play,
  Eye,
  Inbox,
} from "lucide-react";

import {
  ActionCategory,
  ActionItem,
  ActionPriority,
  ActionTab,
  UserRole,
  toWorkModalPriority,
} from "../../../types/actionCenter";
import { useActionCenter } from "../../../hook/employee/useActionCenter";
import { useCurrentFocusTask } from "../../../hook/employee/useCurrentFocusTask";
import { useTaskActions } from "../../../hook/task/useTaskAction";
import { useDraggableWidget } from "../../../hook/employee/useDraggableWidget";
import WorkModal from "./WorkModel";

/* ── Same token set as FloatingFocusWidget / StatCard / globals.css ── */
const C = {
  bg0: "#171514",
  bg1: "#1C1A19",
  bg2: "#201E1D",
  bg3: "#262421",
  border: "#2C2C2B",
  border2: "#37342F",

  text0: "#F5F3EF",
  text1: "#C2BDB6",
  text2: "#8A8780",
  text3: "#56534D",

  blue: "#9EC4F2",
  green: "#6FA383",
  amber: "#D3A566",
  clay: "#CE7253",
  red: "#C97B76",
  lavender: "#A79FC7",
};

// Past this many visible items the panel stops trying to fit everything
// and locks into a fixed, clearly-scrollable region instead.
const LONG_LIST_THRESHOLD = 40;

const ROLE_ACCENT: Record<UserRole, string> = {
  EMPLOYEE: C.blue,
  MANAGER: C.amber,
  ADMIN: C.lavender,
};

const ROLE_TABS: Record<UserRole, ActionTab[]> = {
  EMPLOYEE: ["priority"],
  MANAGER: ["priority", "reviews"],
  ADMIN: ["priority", "reviews", "organization"],
};

const TAB_LABEL: Record<ActionTab, string> = {
  priority: "Yours",
  reviews: "Reviews",
  organization: "Organization",
};

const TAB_ICON: Record<ActionTab, React.ReactNode> = {
  priority: <Zap size={11} />,
  reviews: <ClipboardCheck size={11} />,
  organization: <Building2 size={11} />,
};

const PRIORITY_COLOR: Record<ActionPriority, string> = {
  OVERDUE: C.red,
  TODAY: C.clay,
  HIGH: C.amber,
  MEDIUM: C.blue,
  LOW: C.text3,
};

function categoryIcon(cat: ActionCategory) {
  switch (cat) {
    case "TASK_COMMIT": return <CheckCircle2 size={13} />;
    case "TASK_START": return <Play size={13} />;
    case "TASK_REVIEW": return <Eye size={13} />;
    case "PROOF_REVIEW": return <ClipboardCheck size={13} />;
    case "APPROVAL": return <Users size={13} />;
    case "ORG_ISSUE": return <Building2 size={13} />;
  }
}

function btnStyle(variant: ActionItem["actionVariant"], readOnly?: boolean): React.CSSProperties {
  if (readOnly) {
    return {
      padding: "0 10px", height: 26, borderRadius: 6, fontSize: 11, fontWeight: 500,
      border: `1px solid ${C.border2}`, background: "transparent", color: C.text3,
      cursor: "default", whiteSpace: "nowrap", flexShrink: 0,
    };
  }
  const base: React.CSSProperties = {
    padding: "0 10px", height: 26, borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer",
    border: "1px solid transparent", whiteSpace: "nowrap", flexShrink: 0,
    display: "inline-flex", alignItems: "center", gap: 4,
    transition: "background 120ms ease, border-color 120ms ease, transform 80ms ease",
  };
  switch (variant) {
    case "primary": return { ...base, background: "rgba(158,196,242,0.12)", color: C.blue, border: "1px solid rgba(158,196,242,0.28)" };
    case "secondary": return { ...base, background: C.bg0, color: C.text1, border: `1px solid ${C.border2}` };
    case "danger": return { ...base, background: "rgba(201,123,118,0.12)", color: C.red, border: "1px solid rgba(201,123,118,0.28)" };
    case "ghost": return { ...base, background: "transparent", color: C.text2, border: `1px solid ${C.border}` };
  }
}

function btnHoverClass(variant: ActionItem["actionVariant"], readOnly?: boolean) {
  if (readOnly) return "";
  switch (variant) {
    case "primary": return "ac-btn-primary";
    case "secondary": return "ac-btn-secondary";
    case "danger": return "ac-btn-danger";
    case "ghost": return "ac-btn-ghost";
    default: return "";
  }
}

function ActionRow({ item, onAction }: { item: ActionItem; onAction: (item: ActionItem) => void }) {
  const dotColor = PRIORITY_COLOR[item.priority];

  return (
    <div
      className="ac-row"
      style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 14px", borderBottom: `1px solid ${C.border}`, transition: "background 120ms ease" }}
    >
      <div style={{ marginTop: 4, flexShrink: 0 }}>
        <div
          style={{
            width: 6, height: 6, borderRadius: "50%", background: dotColor,
            boxShadow: item.priority === "OVERDUE" ? `0 0 0 3px ${C.red}22` : "none",
          }}
        />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
          <span style={{ color: C.text2, flexShrink: 0 }}>{categoryIcon(item.category)}</span>
          <p style={{ fontSize: 12.5, fontWeight: 500, color: C.text0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {item.title}
          </p>
        </div>
        <p style={{ fontSize: 11, color: C.text2, marginBottom: item.meta ? 1 : 0 }}>{item.subtitle}</p>
        {item.meta && <p style={{ fontSize: 10.5, color: C.text3 }}>{item.meta}</p>}
      </div>

      <button onClick={() => !item.readOnly && onAction(item)} className={btnHoverClass(item.actionVariant, item.readOnly)} style={btnStyle(item.actionVariant, item.readOnly)}>
        {item.actionLabel}
        {!item.readOnly && <ChevronRight size={10} style={{ opacity: 0.6 }} />}
      </button>
    </div>
  );
}

function EmptyState({ tab }: { tab: ActionTab }) {
  const msg: Record<ActionTab, string> = {
    priority: "Nothing waiting on you",
    reviews: "No pending reviews",
    organization: "Everything is in order",
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", gap: 8 }}>
      <div style={{ width: 40, height: 40, borderRadius: "50%", background: C.bg2, border: `1px solid ${C.border2}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <CheckCircle2 size={19} color={C.text2} />
      </div>
      <p style={{ fontSize: 13, color: C.text1, fontWeight: 500 }}>{msg[tab]}</p>
      <p style={{ fontSize: 11.5, color: C.text3 }}>You are all caught up</p>
    </div>
  );
}

interface PanelProps {
  role: UserRole;
  onCollapse: () => void;
  dragProps: {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => void;
  };
}

function ExpandedPanel({ role, onCollapse, dragProps }: PanelProps) {
  const accent = ROLE_ACCENT[role];
  const tabs = ROLE_TABS[role];

  const { items, loading, countByTab, totalCount, handleAction, removeItem } = useActionCenter(role);

  const [activeTab, setActiveTab] = useState<ActionTab>(tabs[0]);
  const [selectedTask, setSelectedTask] = useState<ActionItem | null>(null);
  const [openWorkModal, setOpenWorkModal] = useState(false);

  const { task: currentFocusTask, hasFocusedTask, refetch: refetchFocus } = useCurrentFocusTask();
  const { startTask, stopTask, pauseLoading, error: actionError } = useTaskActions();

  useEffect(() => {
    if (!tabs.includes(activeTab)) setActiveTab(tabs[0]);
  }, [role, tabs, activeTab]);

  const visibleItems = items.filter((i) => i.tab === activeTab);
  const isLongList = visibleItems.length > LONG_LIST_THRESHOLD;

  // ── overflow-fade: shows a bottom gradient only while there's actually
  // more content below the fold, and hides it once scrolled to the end. ──
  const listRef = useRef<HTMLDivElement>(null);
  const [showBottomFade, setShowBottomFade] = useState(false);

  const checkOverflow = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 4;
    setShowBottomFade(el.scrollHeight > el.clientHeight && !atBottom);
  }, []);

  useEffect(() => {
    checkOverflow();
  }, [visibleItems.length, checkOverflow]);

  const roleLabel: Record<UserRole, string> = { EMPLOYEE: "Employee", MANAGER: "Manager", ADMIN: "Admin" };

  function handleRowAction(item: ActionItem) {
    if (item.readOnly) return;
    if (item.category === "TASK_START") {
      setSelectedTask(item);
      setOpenWorkModal(true);
      return;
    }
    handleAction(item);
  }

  async function handleStartFocus() {
    const resolvedTaskId = selectedTask?.taskId ?? selectedTask?.id;
    if (!resolvedTaskId) return;

    const needsSwitch = hasFocusedTask && !!currentFocusTask && currentFocusTask.id !== resolvedTaskId;

    if (needsSwitch && currentFocusTask) {
      const stopRes = await stopTask(currentFocusTask.id);
      if (!stopRes) return;
    }

    const startRes = await startTask(resolvedTaskId);
    if (!startRes) {
      if (needsSwitch) refetchFocus();
      return;
    }

    setOpenWorkModal(false);
    removeItem(selectedTask!.id);
    setSelectedTask(null);
    refetchFocus();
  }

  return (
    <div
      style={{
        width: 400, borderRadius: 14, background: C.bg1, border: `1px solid ${C.border2}`,
        boxShadow: "0 14px 36px rgba(0,0,0,0.40)", overflow: "hidden", display: "flex", flexDirection: "column",
      }}
    >
      <div style={{ height: 2, background: accent, opacity: 0.55, flexShrink: 0 }} />

      <div
        {...dragProps}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 14px 8px", cursor: "grab", flexShrink: 0, borderBottom: `1px solid ${C.border}` }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <GripVertical size={13} color={C.text3} />
          <Zap size={13} color={accent} />
          <span style={{ fontSize: 13, fontWeight: 600, color: C.text0, letterSpacing: "-0.01em" }}>Action Center</span>
          <span
            style={{
              fontSize: 9.5, fontWeight: 700, padding: "2px 6px", borderRadius: 999,
              background: `${accent}14`, color: accent, border: `1px solid ${accent}2A`,
              textTransform: "uppercase", letterSpacing: "0.04em",
            }}
          >
            {roleLabel[role]}
          </span>
          {totalCount > 0 && (
            <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: `${accent}18`, color: accent, border: `1px solid ${accent}30` }}>
              {totalCount}
            </span>
          )}
        </div>
        <button
          onClick={onCollapse}
          aria-label="Minimise Action Center"
          className="ac-icon-btn"
          style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${C.border}`, background: C.bg0, color: C.text2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background 120ms ease, color 120ms ease" }}
        >
          <Minus size={12} />
        </button>
      </div>

      {tabs.length > 1 && (
        <div style={{ display: "flex", gap: 2, padding: "8px 14px 0", flexShrink: 0 }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            const count = countByTab[tab];
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="ac-tab"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: "7px 7px 0 0",
                  fontSize: 11.5, fontWeight: isActive ? 600 : 400, color: isActive ? accent : C.text2,
                  background: isActive ? `${accent}10` : "transparent", border: "none",
                  borderBottom: isActive ? `1.5px solid ${accent}` : "1.5px solid transparent",
                  cursor: "pointer", transition: "all 120ms ease",
                }}
              >
                <span style={{ color: isActive ? accent : C.text3 }}>{TAB_ICON[tab]}</span>
                {TAB_LABEL[tab]}
                {count > 0 && (
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "0px 5px", borderRadius: 999, background: isActive ? `${accent}20` : C.bg0, color: isActive ? accent : C.text3, minWidth: 16, textAlign: "center" }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div style={{ height: 1, background: C.border, flexShrink: 0 }} />

      {/* ── scroll region: fixed max-height always, so a long list never
          grows the panel — it scrolls from item 1, not just after 40. The
          fade + footer note are what change once the list is genuinely
          long, so the person knows there's more without the UI ballooning. ── */}
      <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
        <div
          ref={listRef}
          onScroll={checkOverflow}
          style={{
            maxHeight: isLongList ? 420 : 480,
            minHeight: 160,
            overflowY: "auto",
            scrollbarWidth: "thin",
            scrollbarColor: `${C.border2} transparent`,
          }}
        >
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 120, gap: 6 }}>
              <Clock size={16} color={C.text3} />
              <span style={{ fontSize: 12, color: C.text3 }}>Loading…</span>
            </div>
          ) : visibleItems.length === 0 ? (
            <EmptyState tab={activeTab} />
          ) : (
            visibleItems.map((item) => <ActionRow key={item.id} item={item} onAction={handleRowAction} />)
          )}
        </div>

        {showBottomFade && (
          <div
            style={{
              position: "absolute", left: 0, right: 0, bottom: 0, height: 28,
              background: `linear-gradient(180deg, transparent, ${C.bg1})`,
              pointerEvents: "none",
            }}
          />
        )}
      </div>

      <div style={{ padding: "8px 14px", borderTop: `1px solid ${C.border}`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 10.5, color: C.text3 }}>
          {isLongList
            ? `Showing ${Math.min(visibleItems.length, 40)} of ${visibleItems.length} — scroll for more`
            : role === "EMPLOYEE" ? "Your priority work" : role === "MANAGER" ? "Your team's actions" : "Company-wide actions"}
        </span>
        <span style={{ fontSize: 10, fontWeight: 600, color: C.text3, textTransform: "uppercase", letterSpacing: "0.05em" }}>Argus</span>
      </div>

      <WorkModal
        open={openWorkModal}
        loading={pauseLoading}
        error={actionError}
        onClose={() => {
          if (pauseLoading) return;
          setOpenWorkModal(false);
          setSelectedTask(null);
        }}
        onConfirm={handleStartFocus}
        targetTask={
          selectedTask
            ? { id: selectedTask.taskId ?? selectedTask.id, title: selectedTask.title, project: selectedTask.project ?? selectedTask.meta, priority: toWorkModalPriority(selectedTask.priority) }
            : null
        }
        currentTask={
          hasFocusedTask && currentFocusTask
            ? { id: currentFocusTask.id, title: currentFocusTask.title, project: currentFocusTask.project, priority: currentFocusTask.priority }
            : null
        }
      />
    </div>
  );
}

interface PillProps {
  role: UserRole;
  count: number;
  dragProps: {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => void;
  };
  onExpand: () => void;
}

function CollapsedPill({ role, count, dragProps, onExpand }: PillProps) {
  const accent = ROLE_ACCENT[role];

  const handleUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const wasClick = dragProps.onPointerUp(e);
    if (wasClick) onExpand();
  };

  return (
    <div
      onPointerDown={dragProps.onPointerDown}
      onPointerMove={dragProps.onPointerMove}
      onPointerUp={handleUp}
      className="ac-pill"
      style={{
        display: "inline-flex", alignItems: "center", gap: 7, padding: "0 14px", height: 38, borderRadius: 999,
        background: C.bg1, border: `1px solid ${C.border2}`, boxShadow: "0 6px 18px rgba(0,0,0,0.28)",
        cursor: "grab", userSelect: "none", transition: "border-color 120ms ease, box-shadow 120ms ease",
      }}
    >
      <Zap size={13} color={accent} />
      <span style={{ fontSize: 12, fontWeight: 600, color: C.text0 }}>Action Center</span>
      {count > 0 ? (
        <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: `${accent}18`, color: accent, border: `1px solid ${accent}30` }}>
          {count}
        </span>
      ) : (
        <Inbox size={11} color={C.text3} />
      )}
    </div>
  );
}

interface ActionCenterProps {
  role?: UserRole;
}

export default function ActionCenter({ role = "EMPLOYEE" }: ActionCenterProps) {
  const { containerRef, anchor, ready, onPointerDown, onPointerMove, onPointerUp } = useDraggableWidget();

  const [collapsed, setCollapsed] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setCollapsed(true);
    setMounted(true);
  }, []);

  const toggleCollapsed = useCallback(() => setCollapsed((prev) => !prev), []);
  const { totalCount } = useActionCenter(role);

  if (!mounted || !ready) return null;

  const dragProps = { onPointerDown, onPointerMove, onPointerUp };

  return (
    <>
      <div ref={containerRef} style={{ position: "fixed", zIndex: 9998, right: anchor.right, bottom: anchor.bottom }}>
        {collapsed ? (
          <div key="pill" className="ac-pop">
            <CollapsedPill role={role} count={totalCount} dragProps={dragProps} onExpand={toggleCollapsed} />
          </div>
        ) : (
          <div key="panel" className="ac-pop">
            <ExpandedPanel role={role} onCollapse={toggleCollapsed} dragProps={dragProps} />
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes acPop { from { opacity: 0; transform: scale(0.93); } to { opacity: 1; transform: scale(1); } }
        .ac-pop { animation: acPop 130ms cubic-bezier(0.16, 1, 0.3, 1); transform-origin: bottom right; }
        .ac-row:hover { background: ${C.bg2}; }
        .ac-tab:hover { background: ${C.bg2}; }
        .ac-icon-btn:hover { background: ${C.bg2}; color: ${C.text0}; }
        .ac-pill:hover { border-color: ${C.border2}; box-shadow: 0 8px 22px rgba(0, 0, 0, 0.34); }
        .ac-btn-primary:hover { background: rgba(158,196,242,0.20) !important; border-color: rgba(158,196,242,0.40) !important; }
        .ac-btn-secondary:hover { background: ${C.bg2} !important; border-color: ${C.border2} !important; }
        .ac-btn-danger:hover { background: rgba(201,123,118,0.18) !important; border-color: rgba(201,123,118,0.40) !important; }
        .ac-btn-ghost:hover { background: ${C.bg2} !important; color: ${C.text1} !important; }
        div::-webkit-scrollbar { width: 6px; }
        div::-webkit-scrollbar-thumb { background: ${C.border2}; border-radius: 999px; }
        div::-webkit-scrollbar-track { background: transparent; }
      `}</style>
    </>
  );
}