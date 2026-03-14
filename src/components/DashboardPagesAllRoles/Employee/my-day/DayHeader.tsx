type Props = {
  name: string;
  taskCount: number;
};

export default function DayHeader({ name, taskCount }: Props) {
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
    <div className="mb-8">
      <h1 className="text-[22px] font-medium text-foreground">
        {greeting}, {name}
      </h1>
      <p className="text-[13px] text-muted mt-1">
        {date} · {taskCount} task{taskCount !== 1 ? "s" : ""} today
      </p>
    </div>
  );
}
