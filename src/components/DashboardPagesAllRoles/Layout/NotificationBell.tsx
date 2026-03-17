// components/layout/NotificationBell.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";

import NotificationItem from "./NotificationItem";
import { useNotificationContext } from "@/components/notifications/providers/NotificationProvider";

export default function NotificationBell() {
  const { unreadCount, notifications } = useNotificationContext();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg transition-colors"
        style={{ color: "#9b9b9b" }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background = "#2a2a2a";
          (e.currentTarget as HTMLElement).style.color = "#ececec";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = "transparent";
          (e.currentTarget as HTMLElement).style.color = "#9b9b9b";
        }}
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <div
            className="absolute top-1 right-1 w-2 h-2 rounded-full"
            style={{ background: "#c0504f" }}
          />
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-10 w-80 rounded-xl overflow-hidden z-50"
          style={{ background: "#1e1e1e", border: "1px solid #2e2e2e" }}
        >
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: "1px solid #2e2e2e" }}
          >
            <p className="text-[13px] font-medium text-foreground">
              Notifications
            </p>
            {unreadCount > 0 && (
              <span
                className="text-[10px] px-2 py-0.5 rounded-full"
                style={{ background: "#301414", color: "#c0504f" }}
              >
                {unreadCount} new
              </span>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex items-center justify-center h-24">
                <p className="text-[13px]" style={{ color: "#444" }}>
                  No notifications
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <NotificationItem key={n._id} notification={n} />
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div
              className="px-4 py-2.5 text-center"
              style={{ borderTop: "1px solid #2e2e2e" }}
            >
              <a
                href="/dashboard/activity"
                className="text-[12px]"
                style={{ color: "#8b7cf6" }}
              >
                View all activity
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
