const ROWS = [
  { t: "Inspect generator room", s: "In focus", c: "#459FF1" },
  { t: "Submit site photos", s: "Proof required", c: "#8A8D91" },
  { t: "Monthly safety check", s: "Verified", c: "#2A2A2A" },
  { t: "Vendor invoice review", s: "Awaiting verification", c: "#8A8D91" },
];

export default function DemoMock() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-[#C8CACD] bg-white shadow-[0_40px_90px_-40px_rgba(42,42,42,0.5)] dark:border-white/15 dark:bg-[#1F1E1D]" aria-label="ARGUS product preview" role="img">
      <div className="flex items-center gap-3 border-b border-[#E6E3DD] bg-[#F4F2EE] px-4 py-3 dark:border-white/10 dark:bg-[#242321]">
        <span className="flex gap-1.5"><i className="h-3 w-3 rounded-full bg-[#EBA35B]" /><i className="h-3 w-3 rounded-full bg-[#94DD5F]" /><i className="h-3 w-3 rounded-full bg-[#459FF1]" /></span>
        <span className="mx-auto rounded-md border border-[#E6E3DD] bg-white px-4 py-1 text-[13px] text-[#6A6862] dark:border-white/10 dark:bg-[#1F1E1D]">app.argus.com/your-company</span>
      </div>
      <div className="flex h-[360px] sm:h-[440px]">
        <div className="hidden w-[190px] shrink-0 flex-col gap-1 bg-[#202020] p-3 sm:flex">
          <p className="px-2 pb-3 pt-1 text-[15px] font-semibold text-white">Mama Earth</p>
          {["Home", "Tasks", "Projects", "Messenger", "Meetings", "Team", "Reports"].map((n, i) => (
            <span key={n} className={`rounded-lg px-3 py-2 text-[14px] ${i === 1 ? "bg-white/10 text-white" : "text-[#A8A8A8]"}`}>{n}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1 bg-[#FBFAF8] p-5 dark:bg-[#161615]">
          <p className="text-[20px] font-semibold text-[#2A2A2A] dark:text-[#F1EFEA]">Good morning, Naman</p>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[["Open", "14", "#2A2A2A"], ["To verify", "3", "#B66FD9"], ["Verified", "21", "#94DD5F"]].map(([k, v, c]) => (
              <div key={k} className="rounded-xl border border-[#E6E3DD] bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1F1E1D]">
                <p className="text-[12.5px] text-[#6A6862]">{k}</p><p className="text-[26px] font-semibold leading-tight" style={{ color: c }}>{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {ROWS.map((r) => (
              <div key={r.t} className="flex items-center gap-3 rounded-xl border border-[#E6E3DD] bg-white px-4 py-3 dark:border-white/10 dark:bg-[#1F1E1D]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.c }} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-[#2A2A2A] dark:text-[#F1EFEA]">{r.t}</span>
                <span className="rounded-md px-2.5 py-1 text-[12.5px] font-medium" style={{ background: `${r.c}26`, color: r.c }}>{r.s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}