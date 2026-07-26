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

const C = {
  bg0: "#17161A",
  bg1: "#1D1B21",
  bg2: "#242229",
  bg3: "#2E2B33",
  bg4: "#3A3641",

  text0: "#F1EEEA",
  text1: "#C7C2C9",
  text2: "#8B8790",
  text3: "#5A5661",

  blue: "#8FB3F5",
  blueDeep: "#2C3A5E",
  green: "#7BC49A",
  gold: "#E0B06B",
  goldDeep: "#5B4726",
  red: "#E08477",
  redDeep: "#5C2E29",
  orange: "#E8935E",
  purple: "#B79AE0",
};

const PRIORITY_STYLE: Record<
  FocusPriority,
  {
    bg: string;
    border: string;
    text: string;
    label: string;
    icon: React.ReactNode;
  }
> = {
  LOW: {
    bg: "rgba(123,196,154,0.10)",
    border: "rgba(123,196,154,0.28)",
    text: C.green,
    label: "Low",
    icon: <Flag size={9} />,
  },
  MEDIUM: {
    bg: "rgba(143,179,245,0.10)",
    border: "rgba(143,179,245,0.28)",
    text: C.blue,
    label: "Medium",
    icon: <Flame size={9} />,
  },
  HIGH: {
    bg: "rgba(224,176,107,0.12)",
    border: "rgba(224,176,107,0.32)",
    text: C.gold,
    label: "High",
    icon: <Zap size={9} />,
  },
  CRITICAL: {
    bg: "rgba(224,132,119,0.14)",
    border: "rgba(224,132,119,0.36)",
    text: C.red,
    label: "Critical",
    icon: <AlertTriangle size={9} />,
  },
};

const STATUS_STYLE: Record<
  string,
  { dot: string; text: string; label: string; glow: string }
> = {
  IN_FOCUS: {
    dot: C.green,
    text: "#9FD8B6",
    label: "In focus",
    glow: "rgba(123,196,154,0.35)",
  },
  PAUSED: {
    dot: C.gold,
    text: "#EFC48A",
    label: "Paused",
    glow: "rgba(224,176,107,0.35)",
  },
  PROOF_SUBMITTED: {
    dot: C.blue,
    text: "#AFC9F7",
    label: "Awaiting review",
    glow: "rgba(143,179,245,0.35)",
  },
};

// ── Elapsed-time formatting ──────────────────────────────────────────────
// Under 60 minutes: MM:SS (ticking).
// 60 minutes or more: "Xh YYm" (no seconds — cleaner at a glance).
function formatElapsed(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, "0")}m`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// ── Live elapsed timer — pause-aware ─────────────────────────────────────
// Elapsed time = focusAccumulatedSeconds (frozen total from past sessions)
// + however long the CURRENT session has been running, but only while
// status is IN_FOCUS. When paused, focusSessionStartedAt is null and this
// renders a frozen number instead of ticking — and because
// focusAccumulatedSeconds came from the backend, resuming later continues
// from there instead of resetting to 0.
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
      const running = Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(focusSessionStartedAt).getTime()) / 1000,
        ),
      );
      return accumulated + running;
    }
    // PAUSED (or anything else): frozen, do not tick.
    return accumulated;
  }, [status, focusSessionStartedAt, accumulated]);

  const [secs, setSecs] = useState(computeSecs);

  useEffect(() => {
    setSecs(computeSecs());

    if (status !== "IN_FOCUS") return; // frozen while paused — no interval

    const id = setInterval(() => setSecs(computeSecs()), 1000);
    return () => clearInterval(id);
  }, [status, focusSessionStartedAt, accumulated, computeSecs]);

  return (
    <span
      style={{
        color: status === "PAUSED" ? C.gold : C.blue,
        fontVariantNumeric: "tabular-nums",
        fontWeight: 600,
      }}
    >
      {formatElapsed(secs)}
    </span>
  );
}

// ── Header ───────────────────────────────────────────────────────────────
function Header({ task }: { task: FocusTask }) {
  const priorityKey = (
    task.priority ?? "MEDIUM"
  ).toUpperCase() as FocusPriority;

  const priority = PRIORITY_STYLE[priorityKey] ?? PRIORITY_STYLE.MEDIUM;
  const status = STATUS_STYLE[task.status] ?? STATUS_STYLE.IN_FOCUS;

  return (
    <div style={{ padding: "13px 15px 9px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <span
          style={{
            fontSize: 9.5,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.09em",
            color: C.text3,
          }}
        >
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
            border: `1px solid ${C.bg3}`,
            color: status.text,
          }}
        >
          <span
            style={{
              position: "relative",
              width: 6,
              height: 6,
              display: "inline-flex",
            }}
          >
            {task.status === "IN_FOCUS" && (
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: status.dot,
                  animation: "ffwPulse 1.8s ease-out infinite",
                }}
              />
            )}
            <Circle
              size={6}
              fill={status.dot}
              stroke="none"
              style={{ position: "relative" }}
            />
          </span>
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

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            fontSize: 11.5,
            color: C.text2,
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {task.project}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: "2px 7px",
            height: 18,
            borderRadius: 5,
            fontSize: 10,
            fontWeight: 650,
            background: priority.bg,
            border: `1px solid ${priority.border}`,
            color: priority.text,
            flexShrink: 0,
          }}
        >
          {priority.icon}
          {priority.label}
        </span>
      </div>

      {(task.status === "IN_FOCUS" || task.status === "PAUSED") && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            marginTop: 9,
            padding: "6px 10px",
            borderRadius: 9,
            background: C.bg0,
            border: `1px solid ${C.bg3}`,
          }}
        >
          <Timer size={12} color={C.text3} />
          <span style={{ fontSize: 10.5, color: C.text2, fontWeight: 500 }}>
            Focus time
          </span>
          <span style={{ fontSize: 12.5, marginLeft: "auto" }}>
            <ElapsedTimer
              status={task.status}
              focusSessionStartedAt={task.focusSessionStartedAt}
              focusAccumulatedSeconds={task.focusAccumulatedSeconds}
            />
          </span>
          {task.status === "PAUSED" && (
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 700,
                color: C.gold,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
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
  const [ds, setDs] = useState(() =>
    getDeadlineState(task.startedAt, task.deadline),
  );

  useEffect(() => {
    setDs(getDeadlineState(task.startedAt, task.deadline));
    const id = setInterval(
      () => setDs(getDeadlineState(task.startedAt, task.deadline)),
      60_000,
    );
    return () => clearInterval(id);
  }, [task.startedAt, task.deadline]);

  const isUrgent = ds.tier === "overdue" || ds.percent >= 80;

  return (
    <div style={{ padding: "10px 15px 9px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 7,
          fontSize: 11,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            color: ds.color,
            fontWeight: 600,
          }}
        >
          {isUrgent ? <Flame size={11} /> : <Clock3 size={11} />}
          {ds.label}
        </span>
        <span style={{ color: C.text3, fontWeight: 500 }}>
          Due {formatClockTime(task.deadline)}
        </span>
      </div>

      <div
        style={{
          height: 5,
          borderRadius: 999,
          background: C.bg0,
          overflow: "hidden",
          border: `1px solid ${C.bg3}`,
        }}
      >
        <div
          style={{
            height: "100%",
            borderRadius: 999,
            width: `${ds.percent}%`,
            background: `linear-gradient(90deg, ${ds.color}99, ${ds.color})`,
            boxShadow: `0 0 8px ${ds.color}66`,
            transition: "width 500ms ease-out",
          }}
        />
      </div>

      <p style={{ marginTop: 6, fontSize: 10.5, color: C.text3 }}>
        Started {formatClockTime(task.startedAt)}
      </p>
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

function Actions({
  task,
  onPause,
  onResume,
  onOpenProofModal,
  pauseBusy,
  error,
}: ActionsProps) {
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
              flex: 1,
              height: 33,
              borderRadius: 9,
              fontSize: 12,
              fontWeight: 600,
              border: `1px solid ${C.bg3}`,
              background: C.bg2,
              color: C.text1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              cursor: pauseBusy ? "not-allowed" : "pointer",
              opacity: pauseBusy ? 0.6 : 1,
            }}
          >
            {pauseBusy ? (
              <Loader2 size={12} className="ffw-spin" />
            ) : isPaused ? (
              <Play size={12} />
            ) : (
              <Pause size={12} />
            )}
            {isPaused ? "Resume" : "Pause"}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenProofModal}
          disabled={isSubmitted}
          className={isSubmitted ? "" : "ffw-btn ffw-btn-primary"}
          style={{
            flex: 1,
            height: 33,
            borderRadius: 9,
            fontSize: 12,
            fontWeight: 650,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            cursor: isSubmitted ? "not-allowed" : "pointer",
            background: isSubmitted
              ? "rgba(143,179,245,0.10)"
              : "rgba(232,147,94,0.14)",
            color: isSubmitted ? C.blue : C.orange,
            border: isSubmitted
              ? "1px solid rgba(143,179,245,0.24)"
              : "1px solid rgba(232,147,94,0.32)",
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
            width: 33,
            height: 33,
            borderRadius: 9,
            border: `1px solid ${C.bg3}`,
            background: "transparent",
            color: C.text2,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <ExternalLink size={13} />
        </button>
      </div>

      {error && (
        <p
          style={{
            marginTop: 8,
            fontSize: 10.5,
            color: C.red,
            lineHeight: 1.4,
          }}
        >
          {error}
        </p>
      )}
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

function Card({
  task,
  onCollapse,
  onPause,
  onResume,
  onOpenProofModal,
  pauseBusy,
  error,
  dragHandleProps,
}: CardProps) {
  const ds = getDeadlineState(task.startedAt, task.deadline);
  const isOverdue = ds.tier === "overdue";

  const accent = isOverdue ? C.red : task.status === "PAUSED" ? C.gold : C.blue;
  const accentGlow = isOverdue
    ? "rgba(224,132,119,0.16)"
    : task.status === "PAUSED"
      ? "rgba(224,176,107,0.14)"
      : "rgba(143,179,245,0.14)";

  return (
    <div
      style={{
        width: 328,
        maxWidth: 360,
        borderRadius: 15,
        background: `linear-gradient(180deg, ${accentGlow} 0%, ${C.bg1} 90px)`,
        backgroundColor: C.bg1,
        border: `1px solid ${isOverdue ? C.redDeep : C.bg3}`,
        boxShadow: `0 16px 40px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.02) inset`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: 3,
          background: accent,
          boxShadow: `0 0 12px ${accent}`,
          opacity: 0.9,
        }}
      />

      <div
        {...dragHandleProps}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 13px 4px",
          cursor: "grab",
        }}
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
            width: 26,
            height: 26,
            borderRadius: 8,
            border: `1px solid ${C.bg3}`,
            background: C.bg2,
            color: C.text2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Minus size={12} />
        </button>
      </div>

      <Header task={task} />
      <div style={{ height: 1, background: C.bg3, margin: "2px 15px 0" }} />
      <DeadlineBar task={task} />
      <div style={{ height: 1, background: C.bg3, margin: "0 15px" }} />
      <Actions
        task={task}
        onPause={onPause}
        onResume={onResume}
        onOpenProofModal={onOpenProofModal}
        pauseBusy={pauseBusy}
        error={error}
      />
    </div>
  );
}

// ── Root export ─────────────────────────────────────────────────────────
function FloatingFocusWidget() {
  const { task, hasFocusedTask, pauseFocus, resumeFocus, submitProof } =
    useCurrentFocusTask();

  const {
    stopTask,
    startTask,
    pauseLoading,
    error: actionError,
  } = useTaskActions();

  const {
    containerRef,
    anchor,
    ready,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  } = useDraggableWidget();

  const [collapsed, setCollapsed] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [proofModalOpen, setProofModalOpen] = useState(false);

  useEffect(() => {
    setCollapsed(true);
    setMounted(true);
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => !prev);
  }, []);

  const handleCollapsedPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const wasClick = onPointerUp(e);
      if (wasClick) toggleCollapsed();
    },
    [onPointerUp, toggleCollapsed],
  );

  // stop-focus / start-focus return the FULL updated task (including
  // focusAccumulatedSeconds and focusSessionStartedAt), so we hand that
  // straight to pauseFocus/resumeFocus instead of letting them guess.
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

  const statusStyle = STATUS_STYLE[task.status] ?? STATUS_STYLE.IN_FOCUS;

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
          className="ffw-pop ffw-pill"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "0 15px",
            height: 40,
            borderRadius: 999,
            background: `linear-gradient(180deg, ${C.bg2}, ${C.bg1})`,
            border: `1px solid ${C.bg3}`,
            boxShadow: `0 8px 22px rgba(0,0,0,0.35), 0 0 0 1px ${statusStyle.glow} inset`,
            cursor: "grab",
            userSelect: "none",
          }}
        >
          <span
            style={{
              position: "relative",
              width: 7,
              height: 7,
              display: "inline-flex",
            }}
          >
            {task.status === "IN_FOCUS" && (
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: statusStyle.dot,
                  animation: "ffwPulse 1.8s ease-out infinite",
                }}
              />
            )}
            <Circle
              size={7}
              fill={statusStyle.dot}
              stroke="none"
              style={{ position: "relative" }}
            />
          </span>

          <span
            style={{
              maxWidth: 150,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontSize: 12.5,
              fontWeight: 600,
              color: C.text0,
            }}
          >
            {task.title}
          </span>

          <span
            style={{
              fontSize: 9.5,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 6,
              background:
                task.status === "IN_FOCUS"
                  ? "rgba(123,196,154,0.14)"
                  : task.status === "PAUSED"
                    ? "rgba(224,176,107,0.14)"
                    : "rgba(143,179,245,0.14)",
              color: statusStyle.text,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {task.status === "IN_FOCUS"
              ? "Live"
              : task.status === "PAUSED"
                ? "Paused"
                : "Submitted"}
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

      <SubmitProofModal
        open={proofModalOpen}
        onClose={() => setProofModalOpen(false)}
        taskId={task.id}
        onSuccess={handleProofSuccess}
      />

      <style jsx global>{`
        @keyframes ffwPop {
          from {
            opacity: 0;
            transform: scale(0.94) translateY(4px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes ffwPulse {
          0% {
            box-shadow: 0 0 0 0 currentColor;
            opacity: 0.9;
          }
          70% {
            box-shadow: 0 0 0 6px transparent;
            opacity: 0;
          }
          100% {
            opacity: 0;
          }
        }
        @keyframes ffwSpin {
          to {
            transform: rotate(360deg);
          }
        }
        .ffw-spin {
          animation: ffwSpin 700ms linear infinite;
        }
        .ffw-pop {
          animation: ffwPop 140ms cubic-bezier(0.16, 1, 0.3, 1);
          transform-origin: bottom right;
        }
        .ffw-pill:hover {
          border-color: ${C.bg4};
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.4);
        }
        .ffw-icon-btn:hover {
          color: ${C.text0};
          background: ${C.bg4};
        }
        .ffw-btn {
          transition:
            background 120ms ease,
            border-color 120ms ease,
            transform 80ms ease,
            box-shadow 120ms ease;
        }
        .ffw-btn:active {
          transform: translateY(1px);
        }
        .ffw-btn-secondary:hover {
          background: ${C.bg4} !important;
          border-color: ${C.bg4} !important;
        }
        .ffw-btn-primary:hover {
          background: rgba(232, 147, 94, 0.22) !important;
          border-color: rgba(232, 147, 94, 0.48) !important;
          box-shadow: 0 0 14px rgba(232, 147, 94, 0.18);
        }
        .ffw-btn-ghost:hover {
          color: ${C.text0} !important;
          border-color: ${C.text2} !important;
        }
      `}</style>
    </div>
  );
}

export default FloatingFocusWidget;
