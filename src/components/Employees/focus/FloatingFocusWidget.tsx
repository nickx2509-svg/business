// components/focus/FloatingFocusWidget.tsx
"use client";

import { useCallback, useEffect, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  GripVertical,
  Minus,
  Play,
  Pause,
  Circle,
  CheckCircle2,
  ExternalLink,
  Timer,
  Flame,
  Zap,
  AlertTriangle,
  Flag,
  Clock3,
  Loader2,
} from "lucide-react";

import { useCurrentFocusTask } from "../../../hook/employee/useCurrentFocusTask";
import { useDraggableWidget } from "../../../hook/employee/useDraggableWidget";
import {
  formatClockTime,
  getDeadlineState,
} from "../../../lib/dummy/FocusDeadline";
import type { FocusPriority, FocusTask } from "../../../types/focus";
import { useTaskActions } from "../../../hook/task/useTaskAction";
import SubmitProofModal from "../../task/SubmitProofModal";
// NOTE: adjust this relative path to wherever SubmitProofModal actually lives

/* ── Shared token set — same values as globals.css / StatCard /
   PageHeader / DepartmentFilter. One palette, everywhere. ── */
const C = {
  bg0: "#171514",
  bg1: "#1C1A19",
  bg2: "#201E1D",
  bg3: "#262421",
  bg4: "#2C2C2B",
  border: "#2C2C2B",
  border2: "#37342F",

  text0: "#F5F3EF",
  text1: "#C2BDB6",
  text2: "#8A8780",
  text3: "#56534D",

  blue: "#9EC4F2",
  green: "#6FA383",
  amber: "#D3A566",
  red: "#C97B76",
  lavender: "#A79FC7",
};

const PRIORITY_STYLE: Record<
  FocusPriority,
  { bg: string; border: string; text: string; label: string; icon: React.ReactNode }
> = {
  LOW: { bg: "rgba(111,163,131,0.10)", border: "rgba(111,163,131,0.26)", text: C.green, label: "Low", icon: <Flag size={9} /> },
  MEDIUM: { bg: "rgba(158,196,242,0.10)", border: "rgba(158,196,242,0.26)", text: C.blue, label: "Medium", icon: <Flame size={9} /> },
  HIGH: { bg: "rgba(211,165,102,0.12)", border: "rgba(211,165,102,0.30)", text: C.amber, label: "High", icon: <Zap size={9} /> },
  CRITICAL: { bg: "rgba(201,123,118,0.14)", border: "rgba(201,123,118,0.34)", text: C.red, label: "Critical", icon: <AlertTriangle size={9} /> },
};

/* ── Status now carries a RING SHAPE, not a card color.
   dot   = the small filled circle
   ring  = "pulse" | "dashed" | "solid" | "none" — the special touch
            that replaces the old status-tinted glow/border. ── */
const STATUS_STYLE: Record<
  string,
  { dot: string; text: string; label: string; ring: "pulse" | "dashed" | "solid" }
> = {
  IN_FOCUS: { dot: C.green, text: "#9FD8B6", label: "In focus", ring: "pulse" },
  PAUSED: { dot: C.amber, text: "#E4C48F", label: "Paused", ring: "dashed" },
  PROOF_SUBMITTED: { dot: C.blue, text: "#B9D3F5", label: "Awaiting review", ring: "solid" },
};

function StatusDot({ status, size = 7 }: { status: string; size?: number }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.IN_FOCUS;
  const ringSize = size + 8;

  return (
    <span
      style={{
        position: "relative",
        width: ringSize,
        height: ringSize,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {s.ring === "pulse" && (
        <span
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: "50%",
            background: s.dot,
            animation: "ffwPulse 1.8s ease-out infinite",
          }}
        />
      )}
      {s.ring === "dashed" && (
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: `1.5px dashed ${s.dot}80`,
            animation: "ffwRotate 6s linear infinite",
          }}
        />
      )}
      {s.ring === "solid" && (
        <span
          style={{
            position: "absolute",
            inset: 1,
            borderRadius: "50%",
            border: `1.5px solid ${s.dot}55`,
          }}
        />
      )}
      <Circle size={size} fill={s.dot} stroke="none" style={{ position: "relative" }} />
    </span>
  );
}

// ── Elapsed-time formatting ──────────────────────────────────────────────
function formatElapsed(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, "0")}m`;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// ── Live elapsed timer — pause-aware ─────────────────────────────────────
function ElapsedTimer({
  status,
  focusSessionStartedAt,
  focusAccumulatedSeconds,
}: {
  status: string;
  focusSessionStartedAt?: string | null;
  focusAccumulatedSeconds?: number;
}) {
  const accumulated = focusAccumulatedSeconds ?? 0;

  const computeSecs = useCallback(() => {
    if (status === "IN_FOCUS" && focusSessionStartedAt) {
      const running = Math.max(0, Math.floor((Date.now() - new Date(focusSessionStartedAt).getTime()) / 1000));
      return accumulated + running;
    }
    return accumulated;
  }, [status, focusSessionStartedAt, accumulated]);

  const [secs, setSecs] = useState(computeSecs);

  useEffect(() => {
    setSecs(computeSecs());
    if (status !== "IN_FOCUS") return;
    const id = setInterval(() => setSecs(computeSecs()), 1000);
    return () => clearInterval(id);
  }, [status, focusSessionStartedAt, accumulated, computeSecs]);

  return (
    <span style={{ color: status === "PAUSED" ? C.amber : C.blue, fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>
      {formatElapsed(secs)}
    </span>
  );
}

// ── Header ───────────────────────────────────────────────────────────────
function Header({ task }: { task: FocusTask }) {
  const priorityKey = (task.priority ?? "MEDIUM").toUpperCase() as FocusPriority;
  const priority = PRIORITY_STYLE[priorityKey] ?? PRIORITY_STYLE.MEDIUM;
  const status = STATUS_STYLE[task.status] ?? STATUS_STYLE.IN_FOCUS;

  return (
    <div style={{ padding: "13px 15px 9px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 9.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", color: C.text3 }}>
          Current focus
        </span>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "3px 9px",
            borderRadius: 999,
            fontSize: 10,
            fontWeight: 600,
            background: C.bg0,
            border: `1px solid ${C.border}`,
            color: status.text,
          }}
        >
          <StatusDot status={task.status} size={6} />
          {status.label}
        </span>
      </div>

      <p
        style={{
          fontSize: 14,
          fontWeight: 650,
          color: C.text0,
          lineHeight: 1.4,
          letterSpacing: "-0.01em",
          overflow: "hidden",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          marginBottom: 7,
        }}
      >
        {task.title}
      </p>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11.5, color: C.text2, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {task.project}
        </span>
        <span
          style={{
            display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 7px", height: 18, borderRadius: 5,
            fontSize: 10, fontWeight: 650, background: priority.bg, border: `1px solid ${priority.border}`, color: priority.text, flexShrink: 0,
          }}
        >
          {priority.icon}
          {priority.label}
        </span>
      </div>

      {(task.status === "IN_FOCUS" || task.status === "PAUSED") && (
        <div
          style={{
            display: "flex", alignItems: "center", gap: 7, marginTop: 9, padding: "6px 10px", borderRadius: 9,
            background: C.bg0, border: `1px solid ${C.border}`,
          }}
        >
          <Timer size={12} color={C.text3} />
          <span style={{ fontSize: 10.5, color: C.text2, fontWeight: 500 }}>Focus time</span>
          <span style={{ fontSize: 12.5, marginLeft: "auto" }}>
            <ElapsedTimer status={task.status} focusSessionStartedAt={task.focusSessionStartedAt} focusAccumulatedSeconds={task.focusAccumulatedSeconds} />
          </span>
          {task.status === "PAUSED" && (
            <span style={{ fontSize: 9.5, fontWeight: 700, color: C.amber, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Paused
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ── Deadline bar ─────────────────────────────────────────────────────────
function DeadlineBar({ task }: { task: FocusTask }) {
  const [ds, setDs] = useState(() => getDeadlineState(task.startedAt, task.deadline));

  useEffect(() => {
    setDs(getDeadlineState(task.startedAt, task.deadline));
    const id = setInterval(() => setDs(getDeadlineState(task.startedAt, task.deadline)), 60_000);
    return () => clearInterval(id);
  }, [task.startedAt, task.deadline]);

  const isUrgent = ds.tier === "overdue" || ds.percent >= 80;

  return (
    <div style={{ padding: "10px 15px 9px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 7, fontSize: 11 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: ds.color, fontWeight: 600 }}>
          {isUrgent ? <Flame size={11} /> : <Clock3 size={11} />}
          {ds.label}
        </span>
        <span style={{ color: C.text3, fontWeight: 500 }}>Due {formatClockTime(task.deadline)}</span>
      </div>

      <div style={{ height: 5, borderRadius: 999, background: C.bg0, overflow: "hidden", border: `1px solid ${C.border}` }}>
        <div
          style={{
            height: "100%", borderRadius: 999, width: `${ds.percent}%`,
            background: ds.color, transition: "width 500ms ease-out",
          }}
        />
      </div>

      <p style={{ marginTop: 6, fontSize: 10.5, color: C.text3 }}>Started {formatClockTime(task.startedAt)}</p>
    </div>
  );
}

// ── Actions ──────────────────────────────────────────────────────────────
interface ActionsProps {
  task: FocusTask;
  onPause: () => void;
  onResume: () => void;
  onOpenProofModal: () => void;
  pauseBusy: boolean;
  error: string | null;
}

function Actions({ task, onPause, onResume, onOpenProofModal, pauseBusy, error }: ActionsProps) {
  const isSubmitted = task.status === "PROOF_SUBMITTED";
  const isPaused = task.status === "PAUSED";

  return (
    <div style={{ padding: "11px 15px 15px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        {!isSubmitted && (
          <button
            type="button"
            onClick={isPaused ? onResume : onPause}
            disabled={pauseBusy}
            className="ffw-btn ffw-btn-secondary"
            style={{
              flex: 1, height: 33, borderRadius: 9, fontSize: 12, fontWeight: 600,
              border: `1px solid ${C.border2}`, background: C.bg3, color: C.text1,
              display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
              cursor: pauseBusy ? "not-allowed" : "pointer", opacity: pauseBusy ? 0.6 : 1,
            }}
          >
            {pauseBusy ? <Loader2 size={12} className="ffw-spin" /> : isPaused ? <Play size={12} /> : <Pause size={12} />}
            {isPaused ? "Resume" : "Pause"}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenProofModal}
          disabled={isSubmitted}
          className={isSubmitted ? "" : "ffw-btn ffw-btn-primary"}
          style={{
            flex: 1, height: 33, borderRadius: 9, fontSize: 12, fontWeight: 650,
            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
            cursor: isSubmitted ? "not-allowed" : "pointer",
            background: isSubmitted ? "rgba(158,196,242,0.08)" : "rgba(158,196,242,0.14)",
            color: C.blue,
            border: isSubmitted ? "1px solid rgba(158,196,242,0.20)" : "1px solid rgba(158,196,242,0.32)",
          }}
        >
          <CheckCircle2 size={12} />
          {isSubmitted ? "Proof submitted" : "Submit proof"}
        </button>

        <button
          type="button"
          aria-label="Open task"
          className="ffw-btn ffw-btn-ghost"
          style={{
            width: 33, height: 33, borderRadius: 9, border: `1px solid ${C.border2}`, background: "transparent",
            color: C.text2, display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
          }}
        >
          <ExternalLink size={13} />
        </button>
      </div>

      {error && <p style={{ marginTop: 8, fontSize: 10.5, color: C.red, lineHeight: 1.4 }}>{error}</p>}
    </div>
  );
}

// ── Full card ─────────────────────────────────────────────────────────────
interface CardProps {
  task: FocusTask;
  onCollapse: () => void;
  onPause: () => void;
  onResume: () => void;
  onOpenProofModal: () => void;
  pauseBusy: boolean;
  error: string | null;
  dragHandleProps: {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => void;
  };
}

function Card({ task, onCollapse, onPause, onResume, onOpenProofModal, pauseBusy, error, dragHandleProps }: CardProps) {
  const ds = getDeadlineState(task.startedAt, task.deadline);
  const isOverdue = ds.tier === "overdue";

  // Only real urgency (overdue) earns a colored top strip now — status
  // (focus/paused/submitted) is communicated entirely by the StatusDot
  // ring shape, never by card color. This is the fix for the "yellow
  // border on pause" problem: pause is no longer a card-level color.
  const stripColor = isOverdue ? C.red : C.blue;

  return (
    <div
      style={{
        width: 328,
        maxWidth: 360,
        borderRadius: 15,
        background: C.bg1,
        border: `1px solid ${isOverdue ? "rgba(201,123,118,0.35)" : C.border}`,
        boxShadow: "0 16px 40px rgba(0,0,0,0.40)",
        overflow: "hidden",
      }}
    >
      <div style={{ height: 2, background: stripColor, opacity: 0.55 }} />

      <div
        {...dragHandleProps}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 13px 4px", cursor: "grab" }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <GripVertical size={13} color={C.text3} />
        </span>
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Minimise focus widget"
          className="ffw-icon-btn"
          style={{
            width: 26, height: 26, borderRadius: 8, border: `1px solid ${C.border2}`, background: C.bg3, color: C.text2,
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
          }}
        >
          <Minus size={12} />
        </button>
      </div>

      <Header task={task} />
      <div style={{ height: 1, background: C.border, margin: "2px 15px 0" }} />
      <DeadlineBar task={task} />
      <div style={{ height: 1, background: C.border, margin: "0 15px" }} />
      <Actions task={task} onPause={onPause} onResume={onResume} onOpenProofModal={onOpenProofModal} pauseBusy={pauseBusy} error={error} />
    </div>
  );
}

// ── Root export ─────────────────────────────────────────────────────────
function FloatingFocusWidget() {
  const { task, hasFocusedTask, pauseFocus, resumeFocus, submitProof } = useCurrentFocusTask();
  const { stopTask, startTask, pauseLoading, error: actionError } = useTaskActions();
  const { containerRef, anchor, ready, onPointerDown, onPointerMove, onPointerUp } = useDraggableWidget();

  const [collapsed, setCollapsed] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [proofModalOpen, setProofModalOpen] = useState(false);

  useEffect(() => {
    setCollapsed(true);
    setMounted(true);
  }, []);

  const toggleCollapsed = useCallback(() => setCollapsed((prev) => !prev), []);

const handleCollapsedPointerUp = useCallback(
  (e: ReactPointerEvent<HTMLDivElement>) => {
    const wasClick = onPointerUp(e);
    if (wasClick) toggleCollapsed();
  },
  [onPointerUp, toggleCollapsed],
);

  const handlePause = useCallback(async () => {
    if (!task) return;
    const res = await stopTask(task.id);
    if (res?.task) pauseFocus(res.task);
  }, [task, stopTask, pauseFocus]);

  const handleResume = useCallback(async () => {
    if (!task) return;
    const res = await startTask(task.id);
    if (res?.task) resumeFocus(res.task);
  }, [task, startTask, resumeFocus]);

  const handleProofSuccess = useCallback(
    (updatedTask: FocusTask) => {
      submitProof(updatedTask);
      setProofModalOpen(false);
    },
    [submitProof],
  );

  if (!hasFocusedTask || !task || !mounted || !ready) return null;

  return (
    <div ref={containerRef} className="fixed z-[9999]" style={{ right: anchor.right, bottom: anchor.bottom }}>
      {collapsed ? (
        <div
          key="collapsed"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={handleCollapsedPointerUp}
          className="ffw-pop ffw-pill"
          style={{
            display: "inline-flex", alignItems: "center", gap: 8, padding: "0 15px", height: 40, borderRadius: 999,
            background: C.bg1, border: `1px solid ${C.border2}`, boxShadow: "0 8px 22px rgba(0,0,0,0.32)",
            cursor: "grab", userSelect: "none",
          }}
        >
          <StatusDot status={task.status} size={7} />

          <span style={{ maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 12.5, fontWeight: 600, color: C.text0 }}>
            {task.title}
          </span>

          <span
            style={{
              fontSize: 9.5, fontWeight: 700, padding: "2px 8px", borderRadius: 6,
              background:
                task.status === "IN_FOCUS" ? "rgba(111,163,131,0.14)" :
                task.status === "PAUSED" ? "rgba(211,165,102,0.14)" : "rgba(158,196,242,0.14)",
              color: (STATUS_STYLE[task.status] ?? STATUS_STYLE.IN_FOCUS).text,
              textTransform: "uppercase", letterSpacing: "0.05em",
            }}
          >
            {task.status === "IN_FOCUS" ? "Live" : task.status === "PAUSED" ? "Paused" : "Submitted"}
          </span>
        </div>
      ) : (
        <div key="expanded" className="ffw-pop">
          <Card
            task={task}
            onCollapse={toggleCollapsed}
            onPause={handlePause}
            onResume={handleResume}
            onOpenProofModal={() => setProofModalOpen(true)}
            pauseBusy={pauseLoading}
            error={actionError}
            dragHandleProps={{ onPointerDown, onPointerMove, onPointerUp }}
          />
        </div>
      )}

      <SubmitProofModal open={proofModalOpen} onClose={() => setProofModalOpen(false)} taskId={task.id} onSuccess={handleProofSuccess} />

      <style jsx global>{`
        @keyframes ffwPop { from { opacity: 0; transform: scale(0.94) translateY(4px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes ffwPulse { 0% { box-shadow: 0 0 0 0 currentColor; opacity: 0.9; } 70% { box-shadow: 0 0 0 6px transparent; opacity: 0; } 100% { opacity: 0; } }
        @keyframes ffwRotate { to { transform: rotate(360deg); } }
        @keyframes ffwSpin { to { transform: rotate(360deg); } }
        .ffw-spin { animation: ffwSpin 700ms linear infinite; }
        .ffw-pop { animation: ffwPop 140ms cubic-bezier(0.16, 1, 0.3, 1); transform-origin: bottom right; }
        .ffw-pill:hover { border-color: ${C.border2}; box-shadow: 0 10px 26px rgba(0, 0, 0, 0.38); }
        .ffw-icon-btn:hover { color: ${C.text0}; background: ${C.bg4}; }
        .ffw-btn { transition: background 120ms ease, border-color 120ms ease, transform 80ms ease; }
        .ffw-btn:active { transform: translateY(1px); }
        .ffw-btn-secondary:hover { background: ${C.bg4} !important; border-color: ${C.border2} !important; }
        .ffw-btn-primary:hover { background: rgba(158,196,242,0.22) !important; border-color: rgba(158,196,242,0.48) !important; }
        .ffw-btn-ghost:hover { color: ${C.text0} !important; border-color: ${C.text2} !important; }
      `}</style>
    </div>
  );
}

export default FloatingFocusWidget;