import { APP_DOMAIN } from "../../lib/appDomain";

type Props = { companyName: string; slug: string };

const NAV = ["Home", "Tasks", "Projects", "Messenger", "Team"];

const STATS = [
  { k: "Open", v: "12" },
  { k: "To verify", v: "3" },
  { k: "Verified", v: "18" },
];

const TASKS = [
  { title: "Inspect generator room", label: "In focus", cls: "bg-st-focus-soft text-st-focus" },
  { title: "Submit site photos", label: "Proof required", cls: "bg-st-proof-soft text-st-proof" },
  { title: "Monthly safety check", label: "Verified", cls: "bg-st-verified-soft text-st-verified" },
];

export default function WorkspacePreview({ companyName, slug }: Props) {
  const name = companyName.trim() || "Your company";
  const address = slug || "your-company";

  return (
    <div aria-hidden="true" className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface">
      {/* Browser bar: the address your team will use */}
      <div className="flex items-center gap-3 border-b border-line bg-sidebar px-3 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </div>
        <div className="flex min-w-0 flex-1 items-center rounded-md border border-line bg-app px-3 py-1 text-xs">
          <span className="shrink-0 text-fg-muted">{APP_DOMAIN}/</span>
          <span className={`truncate ${slug ? "font-medium text-fg" : "text-fg-disabled"}`}>{address}</span>
        </div>
      </div>

      <div className="flex h-[360px]">
        {/* Sidebar: same dark tone as the real one */}
        <div className="flex w-40 shrink-0 flex-col bg-[#202020] p-2">
          <div className="mb-2 flex items-center gap-2 px-2 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.12] text-[11px] font-semibold text-white">
              {(Array.from(name)[0] ?? "A").toUpperCase()}
            </span>
            <span className="truncate text-[13px] font-semibold text-white">{name}</span>
          </div>
          <div className="space-y-px">
            {NAV.map((item, i) => (
              <div key={item} className={`rounded-md px-2.5 py-1.5 text-[13px] ${i === 0 ? "bg-white/[0.10] text-white" : "text-[#A8A8A8]"}`}>
                {item}
              </div>
            ))}
          </div>
          <div className="mt-auto rounded-md border border-white/10 px-2.5 py-2">
            <p className="truncate text-[12px] text-white">{name}</p>
            <p className="text-[11px] text-[#8E8E8E]">Admin · Free</p>
          </div>
        </div>

        {/* Page */}
        <div className="min-w-0 flex-1 bg-app p-4">
          <p className="truncate text-[15px] font-semibold text-fg">Good morning</p>
          <p className="mb-3 text-[11.5px] text-fg-muted">Here is {name} today · sample data</p>

          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
            {STATS.map((s) => (
              <div key={s.k} className="bg-surface px-3 py-2">
                <p className="text-[10.5px] text-fg-muted">{s.k}</p>
                <p className="text-[17px] font-semibold leading-tight text-fg">{s.v}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-1.5">
            {TASKS.map((t) => (
              <div key={t.title} className="flex items-center justify-between rounded-md border border-line bg-surface px-3 py-2">
                <span className="truncate text-[12.5px] text-fg">{t.title}</span>
                <span className={`ml-2 shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${t.cls}`}>{t.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}