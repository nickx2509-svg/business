"use client";

import { useActivity } from "@/hook/useActivity";
import ActivityEventList from "@/components/DashboardPagesAllRoles/Employee/activity/ActivityEventList";
import ActivitySkeleton from "../../Layout/skeletons/ActivitySkeleton";

type Props = { name: string };

export default function AdminActivityMain({ name }: Props) {
  const { events, loading, error } = useActivity();

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-foreground">Activity</h1>
        <p className="text-[13px] text-muted mt-1">
          All company activity, {name}
        </p>
      </div>

      {loading && <ActivitySkeleton />}
      {error && (
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      )}
      {!loading && !error && <ActivityEventList events={events} />}
    </div>
  );
}
