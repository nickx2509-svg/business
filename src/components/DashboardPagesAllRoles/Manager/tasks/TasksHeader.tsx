type Props = { name: string };

export default function TasksHeader({ name }: Props) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-[20px] font-medium text-foreground">Team Tasks</h1>
        <p className="text-[13px] text-muted mt-1">
          Review and verify your team's work, {name}
        </p>
      </div>
    </div>
  );
}
