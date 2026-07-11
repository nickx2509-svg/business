// components/modals/NotificationPanel.tsx

"use client";

import { Bell, X } from "lucide-react";

const POPUP_BG = "#383735";
const POPUP_BORDER = "#51504E";
const TEXT_PRIMARY = "#EDEAE2";
const TEXT_SECONDARY = "#A6A197";
const TEXT_MUTED = "#6E6A62";
const ICON_MUTED = "#928D83";
const HOVER_BG = "rgba(255,255,255,0.05)";
const ACCENT = "#9EC4F2";

type Notification = {
  _id: string;
  type: string;
  message: string;
  taskTitle: string;
  userName: string;
  createdAt: string;
  isRead: boolean;
  title?: string;
};

const typeLabel: Record<string, string> = {
  TASK_ASSIGNED: "Task assigned",
  TASK_VERIFIED: "Task verified",
  TASK_REJECTED: "Task rejected",
  TASK_PROOF_SUBMITTED: "Proof submitted",
  TASK_COMPLETED: "Task completed",
  TASK_OVERDUE: "Task overdue",
  URGENT_MESSAGE: "Urgent message",
  SYSTEM: "System notification",
};

// Muted equivalents of the old saturated palette — same information,
// none of it fighting for attention against everything else.
const typeColor: Record<string, string> = {
  TASK_ASSIGNED: "#9EC4F2",
  TASK_VERIFIED: "#6FA383",
  TASK_REJECTED: "#B0615B",
  TASK_PROOF_SUBMITTED: "#CE7253",
  TASK_COMPLETED: "#B9A8E0",
  TASK_OVERDUE: "#CE7253",
  URGENT_MESSAGE: "#B0615B",
  SYSTEM: "#928D83",
};

function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

type Props = {
  notifications: Notification[];
  loading: boolean;
  onClose: () => void;
};

function NotificationPanel({ notifications, loading, onClose }: Props) {
  return (
    <>
      <div onClick={onClose} className="fixed inset-0 z-40" />

      <div
        className="absolute right-0 top-[52px] w-[360px] rounded-[14px] shadow-[0_20px_50px_rgba(0,0,0,0.45)] z-50 overflow-hidden"
        style={{ background: POPUP_BG, border: `1px solid ${POPUP_BORDER}` }}
      >
        <div
          className="flex items-center justify-between px-4 h-[46px]"
          style={{ borderBottom: `1px solid ${POPUP_BORDER}` }}
        >
          <span
            className="text-[13px] font-semibold flex items-center gap-2"
            style={{ color: TEXT_PRIMARY }}
          >
            <Bell size={14} style={{ color: ICON_MUTED }} />
            Notifications
          </span>
          <button
            onClick={onClose}
            className="rounded-[6px] p-1 transition-colors duration-100"
            style={{ color: ICON_MUTED }}
            onMouseEnter={(e) => (e.currentTarget.style.background = HOVER_BG)}
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <X size={14} />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto">
          {loading && (
            <p
              className="text-center text-[12px] py-8"
              style={{ color: TEXT_MUTED }}
            >
              Loading...
            </p>
          )}

          {!loading && notifications.length === 0 && (
            <p
              className="text-center text-[12px] py-8"
              style={{ color: TEXT_MUTED }}
            >
              No notifications yet
            </p>
          )}

          {!loading &&
            notifications.map((n) => (
              <div
                key={n._id}
                className="flex gap-3 px-4 py-3 transition-colors duration-100"
                style={{
                  borderBottom: `1px solid ${POPUP_BORDER}`,
                  background: !n.isRead
                    ? "rgba(255,255,255,0.02)"
                    : "transparent",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = HOVER_BG)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = !n.isRead
                    ? "rgba(255,255,255,0.02)"
                    : "transparent")
                }
              >
                <div
                  className="w-[7px] h-[7px] rounded-full mt-1.5 flex-shrink-0"
                  style={{ background: typeColor[n.type] ?? ICON_MUTED }}
                />

                <div className="flex-1 min-w-0">
                  <p
                    className="text-[12px] leading-snug"
                    style={{ color: TEXT_PRIMARY }}
                  >
                    <span className="font-medium">{n.userName}</span>
                    <span style={{ color: TEXT_MUTED }}> · </span>
                    <span style={{ color: typeColor[n.type] ?? ICON_MUTED }}>
                      {typeLabel[n.type] ?? n.type}
                    </span>
                  </p>
                  <p
                    className="text-[11px] mt-0.5 truncate"
                    style={{ color: TEXT_SECONDARY }}
                  >
                    {n.taskTitle}
                  </p>
                  <p className="text-[10px] mt-1" style={{ color: TEXT_MUTED }}>
                    {timeAgo(n.createdAt)}
                  </p>
                </div>

                {!n.isRead && (
                  <div
                    className="w-[6px] h-[6px] rounded-full mt-2 flex-shrink-0"
                    style={{ background: ACCENT }}
                  />
                )}
              </div>
            ))}
        </div>
      </div>
    </>
  );
}

export default NotificationPanel;
