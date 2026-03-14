type Props = {
  name: string;
  teamName: string;
  memberCount: number;
  activeCount: number;
};

export default function TeamHeader({
  name,
  teamName,
  memberCount,
  activeCount,
}: Props) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-[20px] font-medium text-foreground">{teamName}</h1>
        <p className="text-[13px] text-muted mt-1">
          {memberCount} member{memberCount !== 1 ? "s" : ""} · managed by {name}
        </p>
      </div>

      <div
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px]"
        style={{
          background: activeCount > 0 ? "#153a26" : "#1e1e1e",
          color: activeCount > 0 ? "#3aaa6e" : "#555",
        }}
      >
        <div
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: activeCount > 0 ? "#3aaa6e" : "#333" }}
        />
        {activeCount > 0 ? `${activeCount} in focus` : "No one active"}
      </div>
    </div>
  );
}
