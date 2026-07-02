"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import SearchModal from "../../modals/SearchModal";
import { useSearch } from "../../../hook/useSearch";
import CreateTaskModals from "../../modals/CreateTaskModals";
import { useNotifications } from "../../../hook/useNotifications";
import NotificationPanel from "../../modals/NotificationPanel";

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
    "/dashboard/work-board": "Work Board",
    "/dashboard/people": "All People",
    "/dashboard/all-teams": "All Teams",
    "/dashboard/all-projects": "All Projects",
    "/dashboard/all-reports": "All Reports",
    "/dashboard/all-departments": "All Departments",
  };
  const title = titleMap[pathname] ?? "Dashboard";

  return (
    <>
      <header className="h-[70px] border-b border-[#363632] flex items-center justify-between px-8">
        {/* LEFT — page title */}
        <h1 className="text-2xl font-heading text-[#F5F3EF]">{title}</h1>

        {/* CENTER — search */}
        <div className="relative group">
          <button
            onClick={() => setOpen(true)}
            className="w-[380px] h-[42px] border border-[#363632] font-heading rounded-xl px-4 text-sm text-left text-[#504E4A] hover:bg-[#171714] cursor-pointer transition"
          >
            Search tasks, employees...
          </button>
          <div className="absolute top-[50px] left-1/2 -translate-x-1/2 hidden group-hover:block bg-[#171714] border border-[#363632] px-3 py-1 rounded-lg text-xs text-[#A8A29E] whitespace-nowrap z-50">
            Search (CMD+K)
          </div>
        </div>

        {/* RIGHT — actions */}
        <div className="flex items-center gap-3">
          {/* create task button */}
          <button
            onClick={() => setCreateOpen(true)}
            className="h-[42px] px-4 rounded-xl border border-[#363632] font-heading text-[#F5F3EF] text-sm hover:bg-[#171714] cursor-pointer transition-all flex items-center gap-2"
          >
            <svg
              width={15}
              height={15}
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M8 3v10M3 8h10" />
            </svg>
            Create Task
          </button>

          <CreateTaskModals
            open={createOpen}
            onClose={() => setCreateOpen(false)}
          />

          {/* notification button — icon + label + badge */}
          <div className="relative">
            <button
              onClick={() => {
                const next = !notifOpen;

                setNotifOpen(next);

                if (next) {
                  markAllRead();
                }
              }}
              className="h-[42px] px-4 rounded-xl border border-[#363632] font-heading text-[#F5F3EF] text-sm hover:bg-[#171714] cursor-pointer transition flex items-center gap-2"
            >
              {/* bell icon */}
              <div className="relative flex items-center">
                🔔
                {/* red dot on icon */}
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#E86060]" />
                )}
              </div>

              {/* label */}
              <span className="text-[#F5F3EF] text-[13px]">Notifications</span>

              {/* unread count badge — only shows when there are unread */}
              {unreadCount > 0 && (
                <span className="bg-[#E86060]/15 text-[#E86060] text-[11px] font-semibold px-1.5 py-0.5 rounded-full leading-none">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* dropdown panel */}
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
