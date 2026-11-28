"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import SidebarContent from "./Sidebar";
import InboxPanel from "./InboxPanel";
import ResizeHandle from "./ResizeHandle";
import { useResizable } from "./useResizable";
import { DUMMY_INBOX, type InboxItem } from "./inboxData";
import SearchModal from "./SearchModal";
import { useInbox } from "../../hook/inbox/useInbox";
const SIDEBAR_PINNED_KEY = "argus-sidebar-pinned";
const INBOX_PINNED_KEY = "argus-inbox-pinned";


type Props = {
  slug: string;
  companyName: string;
  userName: string;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE" | null;
  plan?: string;
  children: React.ReactNode;
};

export default function AppShell({ slug, companyName, userName, role, plan, children }: Props) {
  const pathname = usePathname();
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inboxOpenRef = useRef(false);
  const inboxPinnedRef = useRef(false);
  const prevPath = useRef(pathname);
const inbox = useInbox();
  const sb = useResizable({ key: "argus-sidebar-w", initial: 240, min: 220, max: 340 });
  const ib = useResizable({ key: "argus-inbox-w", initial: 380, min: 320, max: 520 });

  const [pinned, setPinned] = useState(true);        // sidebar docked
  const [peek, setPeek] = useState(false);           // sidebar floating on hover
  const [mobileOpen, setMobileOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [inboxPinned, setInboxPinned] = useState(false);
  const [items, setItems] = useState<InboxItem[]>(DUMMY_INBOX);

  const unread = items.filter((i) => i.unread).length;

  useEffect(() => {
    inboxOpenRef.current = inboxOpen;
  }, [inboxOpen]);
  useEffect(() => {
    inboxPinnedRef.current = inboxPinned;
  }, [inboxPinned]);
  const [searching, setSearching] = useState(false);
useEffect(() => {
  const k = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement;
    const typing = el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearching(true); }
    else if (e.key === "/" && !typing) { e.preventDefault(); setSearching(true); }
  };
  document.addEventListener("keydown", k);
  return () => document.removeEventListener("keydown", k);
}, []);
  /* Load saved choices */
  useEffect(() => {
    try {
      const p = localStorage.getItem(SIDEBAR_PINNED_KEY);
      if (p !== null) setPinned(p === "1");
      if (localStorage.getItem(INBOX_PINNED_KEY) === "1") {
        setInboxPinned(true);
        setInboxOpen(true);
      }
    } catch {}
  }, []);

  /* Page changed: close drawer, hover panel and a floating inbox */
  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    setMobileOpen(false);
    setPeek(false);
    if (!inboxPinnedRef.current) setInboxOpen(false);
  }, [pathname]);

  const savePinned = (value: boolean) => {
    setPinned(value);
    setPeek(false);
    try {
      localStorage.setItem(SIDEBAR_PINNED_KEY, value ? "1" : "0");
    } catch {}
  };

  const saveInboxPinned = (value: boolean) => {
    setInboxPinned(value);
    try {
      localStorage.setItem(INBOX_PINNED_KEY, value ? "1" : "0");
    } catch {}
  };

  /* Hover panel: open now, close after a short delay (never while inbox is open) */
  const openPeek = useCallback(() => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setPeek(true);
  }, []);

  const closePeek = useCallback(() => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      if (!inboxOpenRef.current) setPeek(false);
    }, 250);
  }, []);

  useEffect(() => {
    return () => {
      if (leaveTimer.current) clearTimeout(leaveTimer.current);
    };
  }, []);

  /* Inbox */
  const closeInbox = useCallback(() => {
    setInboxOpen(false);
    inboxOpenRef.current = false;
    setInboxPinned(false);
    try {
      localStorage.setItem(INBOX_PINNED_KEY, "0");
    } catch {}
    if (!pinned) closePeek();
  }, [pinned, closePeek]);

  const toggleInbox = () => (inboxOpen ? closeInbox() : setInboxOpen(true));

  // Floating inbox: close on outside click or Escape
  useEffect(() => {
    if (!inboxOpen || inboxPinned) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element;
      if (ib.ref.current?.contains(target)) return;
      if (target.closest?.("[data-inbox-toggle]")) return;
      closeInbox();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInbox();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [inboxOpen, inboxPinned, closeInbox, ib.ref]);

  // Escape closes the hover panel
  useEffect(() => {
    if (!peek) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !inboxOpenRef.current) setPeek(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [peek]);

  const sidebarProps = {
    slug,
    companyName,
    userName,
    role,
    plan,
    unread,
    inboxOpen,
    onInbox: toggleInbox,
  };

  return (
    <div
      className="flex h-dvh overflow-hidden bg-app"
      style={sb.dragging || ib.dragging ? { cursor: "col-resize", userSelect: "none" } : undefined}
    >
      {/* DESKTOP: docked sidebar. Its right border is the drag handle. */}
      {pinned && (
        <aside
          ref={sb.ref}
          style={{ width: sb.width }}
          className="relative hidden shrink-0 bg-[#202020] md:block"
        >
          <SidebarContent {...sidebarProps} mode="pinned" onToggle={() => savePinned(false)} />
          <ResizeHandle handle={sb.handleProps} dragging={sb.dragging} label="Resize sidebar" />
        </aside>
      )}

      {/* DESKTOP: closed. 3 dashes + left-edge hover zone + floating panel */}
      {!pinned && (
        <>
          <div
            className="fixed bottom-0 left-0 top-0 z-30 hidden w-1.5 md:block"
            onMouseEnter={openPeek}
            onMouseLeave={closePeek}
            aria-hidden="true"
          />

          <button
            type="button"
            onMouseEnter={openPeek}
            onMouseLeave={closePeek}
            onFocus={openPeek}
            onClick={() => savePinned(true)}
            aria-label="Open sidebar"
            title="Click to keep open"
            className="fixed left-2 top-1.5 z-40 hidden h-8 w-8 items-center justify-center rounded-md text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg md:flex"
          >
            <Menu size={18} strokeWidth={1.5} />
          </button>

          <aside
            onMouseEnter={openPeek}
            onMouseLeave={closePeek}
            style={{ width: sb.width }}
            aria-hidden={!peek}
            inert={!peek}
            className={`fixed bottom-12 left-2 top-12 z-50 hidden rounded-lg border border-white/10 bg-[#202020] transition-[transform,opacity] duration-200 ease-out md:block ${
              peek
                ? "translate-x-0 opacity-100"
                : "pointer-events-none -translate-x-[110%] opacity-0"
            }`}
          >
            <SidebarContent {...sidebarProps} mode="peek" onToggle={() => savePinned(true)} />
          </aside>
        </>
      )}

      {/* INBOX (docked when pinned, floating otherwise) */}
      {inboxOpen && (
        <InboxPanel
          inbox={inbox}
          slug={slug}
          items={items}
          onItemsChange={setItems}
          docked={inboxPinned}
          floatLeft={pinned ? sb.width : sb.width + 16}
          inset={!pinned}
          clearMenuButton={inboxPinned && !pinned}
          pinned={inboxPinned}
          onTogglePin={() => saveInboxPinned(!inboxPinned)}
          onClose={closeInbox}
          resize={ib}
        />
      )}

      {/* PHONES: drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-[#202020] transition-transform duration-150 md:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent {...sidebarProps} mode="pinned" onToggle={() => setMobileOpen(false)} />
      </aside>

      {/* PAGE. data-sidebar lets the header leave room for the 3-dash button. */}
      <main
        data-sidebar={pinned ? "open" : "closed"}
        className="group/main relative min-w-0 flex-1 overflow-y-auto"
      >
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="fixed left-2 top-1.5 z-20 flex h-8 w-8 items-center justify-center rounded-md text-fg-secondary hover:bg-hover hover:text-fg md:hidden"
        >
          <Menu size={18} strokeWidth={1.5} />
        </button>
        {children}
      </main>
      {searching && <SearchModal slug={slug} onClose={() => setSearching(false)} />}
    </div>
  );
}