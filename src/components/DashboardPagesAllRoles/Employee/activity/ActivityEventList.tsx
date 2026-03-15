// components/DashboardPagesAllRoles/Employee/activity/ActivityEventList.tsx
import { ActivityEvent } from "@/hook/useActivity";
import ActivityEventRow from "./ActivityEventRow";

type Props = { events: ActivityEvent[] };

export default function ActivityEventList({ events }: Props) {
  if (events.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-36 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No activity yet
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {events.map((event) => (
        <ActivityEventRow key={event._id} event={event} />
      ))}
    </div>
  );
}
