type Props = {
  name: string;
  teamName: string;
  activeCount: number;
};

export default function OverviewHeader({ name, teamName, activeCount }: Props) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-[20px] font-medium text-foreground">
          {greeting}, {name}
        </h1>
        <p className="text-[13px] text-muted mt-1">
          {date} · {teamName}
        </p>
      </div>

      <div
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12px]"
        style={{
          background: activeCount > 0 ? "#153a26" : "#1e1e1e",
          color: activeCount > 0 ? "#3aaa6e" : "#555",
        }}
      >
        <div
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: activeCount > 0 ? "#3aaa6e" : "#333" }}
        />
        {activeCount > 0 ? `${activeCount} active now` : "No one active"}
      </div>
    </div>
  );
}
