export default function DangerSection() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="text-[16px] font-medium text-foreground mb-1"
          style={{ color: "#c0504f" }}
        >
          Danger Zone
        </h2>
        <p className="text-[13px] text-muted">
          Irreversible actions. Be careful.
        </p>
      </div>

      <div className="h-px" style={{ background: "#2e2e2e" }} />

      <div
        className="flex items-center justify-between px-4 py-4 rounded-xl"
        style={{ background: "#1e1e1e", border: "1px solid #3d1a1a" }}
      >
        <div>
          <p className="text-[13px] text-foreground">Delete company</p>
          <p className="text-[11px] text-muted">
            Permanently delete your company and all data
          </p>
        </div>
        <button
          className="px-4 py-2 rounded-lg text-[12px] font-medium transition-colors"
          style={{
            background: "#301414",
            color: "#c0504f",
            border: "1px solid #3d1a1a",
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
