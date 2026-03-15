type Props = {
  name: string;
  totalCount: number;
};

export default function AdminTasksHeader({ name, totalCount }: Props) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-[20px] font-medium text-foreground">All Tasks</h1>
        <p className="text-[13px] text-muted mt-1">
          {totalCount} task{totalCount !== 1 ? "s" : ""} across your company,{" "}
          {name}
        </p>
      </div>

      <button
        className="text-[12px] px-4 py-2 rounded-lg transition-colors"
        style={{
          background: "#1e1640",
          color: "#8b7cf6",
          border: "1px solid #2d2358",
        }}
      >
        + New Task
      </button>
    </div>
  );
}
