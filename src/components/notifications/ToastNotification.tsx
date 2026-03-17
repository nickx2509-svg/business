"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

export type ToastData = {
  id: string;
  type: string;
  taskTitle: string;
  userName: string;
};

const TYPE_CONFIG: Record<
  string,
  { color: string; bg: string; border: string; label: string }
> = {
  TASK_CREATED: {
    color: "#8b7cf6",
    bg: "#1e1640",
    border: "#2d2358",
    label: "New Task",
  },
  TASK_VERIFIED: {
    color: "#3aaa6e",
    bg: "#153a26",
    border: "#1f4d33",
    label: "Verified",
  },
  TASK_REJECTED: {
    color: "#c0504f",
    bg: "#301414",
    border: "#3d1a1a",
    label: "Rejected",
  },
  TASK_PROOF_ADDED: {
    color: "#e8a020",
    bg: "#2a1f08",
    border: "#3a2a10",
    label: "Proof Submitted",
  },
  TASK_STARTED: {
    color: "#8b7cf6",
    bg: "#1e1640",
    border: "#2d2358",
    label: "Focus Started",
  },
  TASK_COMMITTED: {
    color: "#888",
    bg: "#242424",
    border: "#333",
    label: "Committed",
  },
};

type Props = {
  toast: ToastData;
  onDismiss: (id: string) => void;
};

export default function ToastNotification({ toast, onDismiss }: Props) {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const cfg = TYPE_CONFIG[toast.type] ?? {
    color: "#8b7cf6",
    bg: "#1e1640",
    border: "#2d2358",
    label: "Notification",
  };

  useEffect(() => {
    const inTimer = setTimeout(() => setVisible(true), 10);
    const outTimer = setTimeout(() => {
      setLeaving(true);
      setTimeout(() => onDismiss(toast.id), 400);
    }, 4000);

    return () => {
      clearTimeout(inTimer);
      clearTimeout(outTimer);
    };
  }, []);

  function handleDismiss() {
    setLeaving(true);
    setTimeout(() => onDismiss(toast.id), 400);
  }

  return (
    <div
      style={{
        transform: visible && !leaving ? "translateY(0)" : "translateY(-120%)",
        opacity: visible && !leaving ? 1 : 0,
        transition:
          "transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease",
        background: "#1a1a1a",
        border: `1px solid ${cfg.border}`,
        borderLeft: `3px solid ${cfg.color}`,
        borderRadius: "12px",
        padding: "12px 14px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minWidth: "300px",
        maxWidth: "360px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      }}
    >
      <div
        style={{
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          background: cfg.color,
          flexShrink: 0,
        }}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              fontSize: "9px",
              padding: "2px 8px",
              borderRadius: "20px",
              fontWeight: 500,
              background: cfg.bg,
              color: cfg.color,
              flexShrink: 0,
            }}
          >
            {cfg.label}
          </span>
        </div>
        <p
          style={{
            fontSize: "12px",
            color: "#ececec",
            marginTop: "3px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {toast.taskTitle}
        </p>
        <p style={{ fontSize: "11px", color: "#666", marginTop: "1px" }}>
          {toast.userName}
        </p>
      </div>

      <button
        onClick={handleDismiss}
        style={{
          color: "#555",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          flexShrink: 0,
          padding: "2px",
        }}
        onMouseEnter={(e) =>
          ((e.currentTarget as HTMLElement).style.color = "#ececec")
        }
        onMouseLeave={(e) =>
          ((e.currentTarget as HTMLElement).style.color = "#555")
        }
      >
        <X size={14} />
      </button>
    </div>
  );
}
