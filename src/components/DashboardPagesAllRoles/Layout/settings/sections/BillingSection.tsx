export default function BillingSection() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-[16px] font-medium text-foreground mb-1">
          Billing
        </h2>
        <p className="text-[13px] text-muted">Manage your plan and billing</p>
      </div>
      <div className="h-px" style={{ background: "#2e2e2e" }} />
      <div
        className="flex items-center justify-center h-36 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          Billing coming soon
        </p>
      </div>
    </div>
  );
}
