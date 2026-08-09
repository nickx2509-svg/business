// components/Layout/header/Header.tsx

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Bell, Plus, Command } from "lucide-react";
import SearchModal from "../../modals/SearchModal";
import { useSearch } from "../../../hook/useSearch";
import CreateTaskModals from "../../modals/CreateTaskModals";
import { useNotifications } from "../../../hook/useNotifications";
import NotificationPanel from "../../modals/NotificationPanel";

const BORDER = "#323230";
const INPUT_BG = "#242320";
const HOVER_BG = "#29281F";
const POPUP_BG = "#383735";
const POPUP_BORDER = "#51504E";
const TEXT_PRIMARY = "#EDEAE2";
const TEXT_SECONDARY = "#A6A197";
const TEXT_MUTED = "#6E6A62";
const ICON_MUTED = "#928D83";
const ICON_ACTIVE = "#C3C2B7";
const DANGER = "#B0615B";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [query, setQuery] = useState("");
  const { results, loading } = useSearch(query);
  const {
    notifications,
    unreadCount,
    loading: notifLoading,
    markAllRead,
  } = useNotifications();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
        setNotifOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const pathname = usePathname();
  const titleMap: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/dashboard/work-board": "Work board",
    "/dashboard/people": "All people",
    "/dashboard/all-teams": "All teams",
    "/dashboard/all-projects": "All projects",
    "/dashboard/all-reports": "All reports",
    "/dashboard/all-departments": "All departments",
    "/dashboard/ai-chatbot": "Company chat",
  };
  const title = titleMap[pathname] ?? "Dashboard";

  return (
    <>
      <header
        className="h-[70px] flex items-center justify-between px-8"
        style={{ borderBottom: `1px solid ${BORDER}` }}
      >
        {/* LEFT — page title */}
        <h1
          className="text-[20px] font-semibold"
          style={{ color: TEXT_PRIMARY }}
        >
          {title}
        </h1>

        {/* CENTER — search */}
        <div className="relative group">
          <button
            onClick={() => setOpen(true)}
            className="w-[380px] h-[42px] rounded-[10px] px-4 flex items-center gap-2.5 text-[13px] text-left cursor-pointer transition-colors duration-150"
            style={{
              background: INPUT_BG,
              border: `1px solid ${BORDER}`,
              color: TEXT_MUTED,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = HOVER_BG)}
            onMouseLeave={(e) => (e.currentTarget.style.background = INPUT_BG)}
          >
            <Search size={14} style={{ color: ICON_MUTED }} />
            Search tasks, employees...
            <span
              className="ml-auto flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-[5px]"
              style={{
                background: "rgba(255,255,255,0.05)",
                color: TEXT_MUTED,
              }}
            >
              <Command size={9} />K
            </span>
          </button>
        </div>

        {/* RIGHT — actions */}
        <div className="flex items-center gap-3">
          {/* create task button — the one place we use the accent color, so it stands out as the primary action */}
          <button
            onClick={() => setCreateOpen(true)}
            className="h-[42px] px-4 rounded-[10px] text-[13px] font-medium cursor-pointer transition-colors duration-150 flex items-center gap-2"
            style={{ background: "#CE7253", color: "#241407" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#D9835F")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#CE7253")}
          >
            <Plus size={15} strokeWidth={2.4} />
            Create task
          </button>

          <CreateTaskModals
            open={createOpen}
            onClose={() => setCreateOpen(false)}
          />

          {/* notification button */}
          <div className="relative">
            <button
              onClick={() => {
                const next = !notifOpen;
                setNotifOpen(next);
                if (next) markAllRead();
              }}
              className="h-[42px] px-4 rounded-[10px] text-[13px] font-medium cursor-pointer transition-colors duration-150 flex items-center gap-2 relative"
              style={{
                background: notifOpen ? HOVER_BG : "transparent",
                border: `1px solid ${BORDER}`,
                color: TEXT_PRIMARY,
              }}
              onMouseEnter={(e) => {
                if (!notifOpen) e.currentTarget.style.background = HOVER_BG;
              }}
              onMouseLeave={(e) => {
                if (!notifOpen)
                  e.currentTarget.style.background = "transparent";
              }}
            >
              <div className="relative flex items-center">
                <Bell size={15} style={{ color: ICON_MUTED }} />
                {unreadCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 w-[7px] h-[7px] rounded-full"
                    style={{
                      background: DANGER,
                      border: "1.5px solid #1D1C19",
                    }}
                  />
                )}
              </div>

              <span>Notifications</span>

              {unreadCount > 0 && (
                <span
                  className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full leading-none"
                  style={{
                    background: "rgba(176,97,91,0.16)",
                    color: "#D3958D",
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <NotificationPanel
                notifications={notifications}
                loading={notifLoading}
                onClose={() => setNotifOpen(false)}
              />
            )}
          </div>
        </div>
      </header>

      <SearchModal
        open={open}
        onClose={() => setOpen(false)}
        query={query}
        setQuery={setQuery}
        results={results}
        loading={loading}
      />
    </>
  );
}
