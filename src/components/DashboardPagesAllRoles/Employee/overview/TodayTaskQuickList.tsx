"use client";

import { Task } from "@/hook/useTask";
import TodayTaskQuickRow from "./TodayTaskQuickRow";

type Props = {
  tasks: Task[];
  refetch: () => void;
};

export default function TodayTaskQuickList({ tasks, refetch }: Props) {
  if (tasks.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-28 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No pending tasks today
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <TodayTaskQuickRow key={task._id} task={task} refetch={refetch} />
      ))}
    </div>
  );
}
