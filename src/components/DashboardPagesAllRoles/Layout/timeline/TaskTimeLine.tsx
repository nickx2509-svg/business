"use client";

import { useTaskEvent } from "@/hook/useTaskEvent";
import TaskTimelineEvent from "./TaskTimeLineEvent";

type Props = {
  taskId: string;
};

export default function TaskTimeline({ taskId }: Props) {
  const { events, loading, error } = useTaskEvent(taskId);

  // reverse so oldest is first — top to bottom
  const sorted = [...events].reverse();

  return (
    <div>
      <p
        className="text-[10px] uppercase tracking-widest mb-3"
        style={{ color: "#3a3a3a" }}
      >
        Timeline
      </p>

      {loading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div
                className="w-2 h-2 rounded-full mt-1 animate-pulse shrink-0"
                style={{ background: "#2e2e2e" }}
              />
              <div className="flex flex-col gap-1.5 flex-1">
                <div
                  className="h-4 w-24 rounded-full animate-pulse"
                  style={{ background: "#2e2e2e" }}
                />
                <div
                  className="h-3 w-16 rounded-full animate-pulse"
                  style={{ background: "#2a2a2a" }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="text-[11px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      )}

      {!loading && !error && sorted.length === 0 && (
        <p className="text-[12px]" style={{ color: "#444" }}>
          No events yet
        </p>
      )}

      {!loading && !error && sorted.length > 0 && (
        <div>
          {sorted.map((event, i) => (
            <TaskTimelineEvent
              key={event._id}
              event={event}
              isLast={i === sorted.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
