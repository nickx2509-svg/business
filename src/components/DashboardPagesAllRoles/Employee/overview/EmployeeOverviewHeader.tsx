type Props = { name: string };

export default function EmployeeOverviewHeader({ name }: Props) {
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
      <h1 className="text-[20px] font-medium text-foreground">
        {greeting}, {name}
      </h1>
      <p className="text-[13px] text-muted mt-1">{date}</p>
    </div>
  );
}
