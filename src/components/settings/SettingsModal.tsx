"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { visibleSections, type Ctx, type SectionId } from "./settingsConfig";
import {
  AccountSection, AppearanceSection, NotificationsSection, SecuritySection, WorkSection,
} from "./PersonalSections";
import {
  BillingSection, DataSection, PermissionsSection, RulesSection, VerificationSection, WorkspaceSection,
} from "./AdminSections";

export default function SettingsModal({ ctx }: { ctx: Ctx }) {
  const router = useRouter();
  const params = useSearchParams();
  const sections = useMemo(() => visibleSections(ctx.role), [ctx.role]);

  const wanted = params.get("tab");
  const [active, setActive] = useState<SectionId>(
    (sections.find((s) => s.id === wanted)?.id ?? "account") as SectionId,
  );
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const close = () => {
    if (window.history.length > 1) router.back();
    else router.push(`/${ctx.slug}`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const go = (id: SectionId) => {
    setActive(id);
    scroller.current?.scrollTo({ top: 0 });
    window.history.replaceState(null, "", `?tab=${id}`);
  };

  const q = query.trim().toLowerCase();
  const matches = sections.filter((s) => !q || `${s.label} ${s.keywords}`.toLowerCase().includes(q));
  const notify = (m: string) => setToast(m);
  const props = { ctx, notify };

  const content = () => {
    switch (active) {
      case "account": return <AccountSection {...props} />;
      case "appearance": return <AppearanceSection {...props} />;
      case "notifications": return <NotificationsSection {...props} />;
      case "work": return <WorkSection {...props} />;
      case "verification": return <VerificationSection {...props} />;
      case "security": return <SecuritySection {...props} />;
      case "workspace": return <WorkspaceSection {...props} />;
      case "permissions": return <PermissionsSection {...props} />;
      case "rules": return <RulesSection {...props} />;
      case "billing": return <BillingSection {...props} />;
      case "data": return <DataSection {...props} />;
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/55" onClick={close} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className="relative flex h-[min(90vh,800px)] w-full max-w-[1080px] flex-col overflow-hidden rounded-xl border border-line bg-raised"
      >
        {/* Title bar */}
        <div className="flex h-16 shrink-0 items-center border-b border-line px-6">
          <h1 className="flex-1 text-[20px] font-semibold text-fg">Settings</h1>
          <button type="button" onClick={close} autoFocus aria-label="Close settings" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg">
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Phones: a dropdown instead of the list */}
          <div className="shrink-0 border-b border-line p-3 md:hidden">
            <label htmlFor="settings-section" className="sr-only">Section</label>
            <select id="settings-section" value={active} onChange={(e) => go(e.target.value as SectionId)} className="h-11 w-full rounded-lg border border-line-strong bg-inset px-3 text-[15.5px] text-fg outline-none">
              {sections.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>

          {/* Left list */}
          <nav aria-label="Settings sections" className="hidden w-[270px] shrink-0 flex-col overflow-y-auto border-r border-line p-4 md:flex">
            <div className="relative mb-4">
              <Search size={17} strokeWidth={1.6} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && matches[0]) { go(matches[0].id); setQuery(""); } }}
                placeholder="Search settings"
                aria-label="Search settings"
                className="h-11 w-full rounded-lg border border-line bg-inset pl-10 pr-3 text-[15px] text-fg outline-none transition-colors duration-100 placeholder:text-fg-disabled focus:border-line-strong"
              />
            </div>

            {matches.length === 0 ? (
              <p className="px-2 py-6 text-center text-[14.5px] text-fg-muted">No settings match.</p>
            ) : (
              [0, 1, 2].map((g) => {
                const list = matches.filter((s) => s.group === g);
                if (list.length === 0) return null;
                return (
                  <div key={g} className={g > 0 ? "mt-3 border-t border-line pt-3" : ""}>
                    {g === 2 && <p className="px-3 pb-1.5 text-[13px] text-fg-muted">Workspace admin</p>}
                    <ul className="space-y-0.5">
                      {list.map(({ id, label, icon: Icon }) => (
                        <li key={id}>
                          <button
                            type="button"
                            onClick={() => go(id)}
                            aria-current={active === id ? "page" : undefined}
                            className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-[15.5px] transition-colors duration-100 ${
                              active === id ? "bg-active font-medium text-fg" : "text-fg-secondary hover:bg-hover hover:text-fg"
                            }`}
                          >
                            <Icon size={18} strokeWidth={1.6} className={active === id ? "text-fg" : "text-fg-muted"} />
                            {label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })
            )}
          </nav>

          {/* Content */}
          <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-7 md:px-9">
            <div key={active} className="mx-auto max-w-3xl">{content()}</div>
          </div>
        </div>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-fg px-4 py-2.5 text-[14.5px] font-medium text-app">
          {toast}
        </div>
      )}
    </div>
  );
}