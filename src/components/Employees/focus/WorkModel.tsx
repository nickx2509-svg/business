// components/focus/WorkModal.tsx
"use client";

import { useEffect } from "react";
import {
  X,
  Play,
  Pause,
  ArrowDown,
  AlertTriangle,
  Loader2,
  Flag,
  Flame,
  Zap,
} from "lucide-react";

const C = {
  overlay: "rgba(10,9,8,0.62)",
  bg0: "#17161A",
  bg1: "#1D1B21",
  bg2: "#242229",
  bg3: "#2E2B33",
  bg4: "#3A3641",
  border: "#2E2B33",
  border2: "#3D3B38",
  text0: "#F1EEEA",
  text1: "#C7C2C9",
  text2: "#8B8790",
  text3: "#5A5661",
  blue: "#8FB3F5",
  green: "#7BC49A",
  gold: "#E0B06B",
  red: "#E08477",
  orange: "#E8935E",
};

export type WorkModalPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

type PriorityStyleEntry = {
  bg: string;
  border: string;
  text: string;
  icon: React.ReactNode;
  label: string;
};

const PRIORITY_STYLE: Record<WorkModalPriority, PriorityStyleEntry> = {
  LOW: {
    bg: "rgba(123,196,154,0.10)",
    border: "rgba(123,196,154,0.28)",
    text: C.green,
    icon: <Flag size={9} />,
    label: "Low",
  },
  MEDIUM: {
    bg: "rgba(143,179,245,0.10)",
    border: "rgba(143,179,245,0.28)",
    text: C.blue,
    icon: <Flame size={9} />,
    label: "Medium",
  },
  HIGH: {
    bg: "rgba(224,176,107,0.12)",
    border: "rgba(224,176,107,0.32)",
    text: C.gold,
    icon: <Zap size={9} />,
    label: "High",
  },
  CRITICAL: {
    bg: "rgba(224,132,119,0.14)",
    border: "rgba(224,132,119,0.36)",
    text: C.red,
    icon: <AlertTriangle size={9} />,
    label: "Critical",
  },
};

export interface WorkModalTaskSummary {
  id: string;
  title: string;
  project?: string;
  priority?: WorkModalPriority;
}

export interface WorkModalProps {
  open: boolean;
  targetTask: WorkModalTaskSummary | null;
  currentTask: WorkModalTaskSummary | null;
  loading: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

function TaskChip({
  task,
  tone,
}: {
  task: WorkModalTaskSummary;
  tone: "pausing" | "starting";
}) {
  const priority = task.priority ? PRIORITY_STYLE[task.priority] : null;
  const isPausing = tone === "pausing";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "11px 13px",
        borderRadius: 11,
        background: isPausing ? C.bg0 : `rgba(232,147,94,0.08)`,
        border: `1px solid ${isPausing ? C.bg3 : "rgba(232,147,94,0.28)"}`,
      }}
    >
      <div
        style={{
          width: 26,
          height: 26,
          borderRadius: 8,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: isPausing ? C.bg2 : "rgba(232,147,94,0.16)",
          color: isPausing ? C.text2 : C.orange,
        }}
      >
        {isPausing ? <Pause size={13} /> : <Play size={13} />}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 3,
          }}
        >
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: isPausing ? C.text3 : C.orange,
            }}
          >
            {isPausing ? "Currently in focus — will be paused" : "Starting now"}
          </span>
        </div>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: C.text0,
            lineHeight: 1.35,
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            marginBottom: task.project || priority ? 5 : 0,
          }}
        >
          {task.title}
        </p>
        {(task.project || priority) && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            {task.project && (
              <span style={{ fontSize: 11, color: C.text2 }}>
                {task.project}
              </span>
            )}
            {priority && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "1px 6px",
                  height: 16,
                  borderRadius: 5,
                  fontSize: 9.5,
                  fontWeight: 650,
                  background: priority.bg,
                  border: `1px solid ${priority.border}`,
                  color: priority.text,
                }}
              >
                {priority.icon}
                {priority.label}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function WorkModal({
  open,
  targetTask,
  currentTask,
  loading,
  error,
  onConfirm,
  onClose,
}: WorkModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, loading, onClose]);

  if (!open || !targetTask) return null;

  const hasSwitch = !!currentTask && currentTask.id !== targetTask.id;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => !loading && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: C.overlay,
        backdropFilter: "blur(3px)",
        padding: 20,
        animation: "wmFade 140ms ease-out",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 420,
          maxWidth: "100%",
          borderRadius: 16,
          background: `linear-gradient(180deg, rgba(232,147,94,0.06) 0%, ${C.bg1} 100px)`,
          backgroundColor: C.bg1,
          border: `1px solid ${C.border2}`,
          boxShadow:
            "0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.02) inset",
          overflow: "hidden",
          animation: "wmPop 160ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 18px 12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                background: "rgba(232,147,94,0.14)",
                border: "1px solid rgba(232,147,94,0.30)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: C.orange,
              }}
            >
              <Play size={15} />
            </div>
            <div>
              <p
                style={{
                  fontSize: 14.5,
                  fontWeight: 650,
                  color: C.text0,
                  letterSpacing: "-0.01em",
                }}
              >
                {hasSwitch ? "Switch focus task?" : "Start focus"}
              </p>
              <p style={{ fontSize: 11, color: C.text3, marginTop: 1 }}>
                Only one task can be in focus at a time
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
            className="wm-icon-btn"
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              border: `1px solid ${C.bg3}`,
              background: C.bg2,
              color: C.text2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.5 : 1,
            }}
          >
            <X size={13} />
          </button>
        </div>

        <div
          style={{
            padding: "2px 18px 4px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {hasSwitch && currentTask && (
            <>
              <TaskChip task={currentTask} tone="pausing" />
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  color: C.text3,
                }}
              >
                <ArrowDown size={14} />
              </div>
            </>
          )}

          <TaskChip task={targetTask} tone="starting" />

          {!hasSwitch && (
            <p
              style={{
                fontSize: 11.5,
                color: C.text2,
                padding: "2px 2px 0",
                lineHeight: 1.5,
              }}
            >
              This will begin tracking your focus time on this task.
            </p>
          )}

          {error && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 11px",
                borderRadius: 9,
                background: "rgba(224,132,119,0.10)",
                border: "1px solid rgba(224,132,119,0.28)",
                marginTop: 2,
              }}
            >
              <AlertTriangle size={13} color={C.red} />
              <span style={{ fontSize: 11.5, color: C.red }}>{error}</span>
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "16px 18px 18px",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="wm-btn wm-btn-ghost"
            style={{
              flex: 1,
              height: 36,
              borderRadius: 10,
              fontSize: 12.5,
              fontWeight: 600,
              border: `1px solid ${C.bg3}`,
              background: "transparent",
              color: C.text1,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.5 : 1,
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="wm-btn wm-btn-primary"
            style={{
              flex: 1.4,
              height: 36,
              borderRadius: 10,
              fontSize: 12.5,
              fontWeight: 650,
              border: "1px solid rgba(232,147,94,0.40)",
              background: "rgba(232,147,94,0.16)",
              color: C.orange,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? (
              <>
                <Loader2 size={13} className="wm-spin" />
                {hasSwitch ? "Switching…" : "Starting…"}
              </>
            ) : (
              <>
                <Play size={13} />
                {hasSwitch ? "Pause & start new" : "Start focus"}
              </>
            )}
          </button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes wmFade {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes wmPop {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(6px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes wmSpin {
          to {
            transform: rotate(360deg);
          }
        }
        .wm-spin {
          animation: wmSpin 0.7s linear infinite;
        }
        .wm-icon-btn:hover:not(:disabled) {
          background: ${C.bg4};
          color: ${C.text0};
        }
        .wm-btn-ghost:hover:not(:disabled) {
          background: ${C.bg2};
          border-color: ${C.border2};
        }
        .wm-btn-primary:hover:not(:disabled) {
          background: rgba(232, 147, 94, 0.24) !important;
          box-shadow: 0 0 16px rgba(232, 147, 94, 0.2);
        }
      `}</style>
    </div>
  );
}
