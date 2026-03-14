"use client";

import { Task } from "@/hook/useTask";
import TaskTableRow from "./TaskTableRow";

type Props = {
  tasks: Task[];
  selectedTaskId: string | null;
  onRowClick: (task: Task) => void;
};

const COL = "grid-cols-[1fr_130px_80px_100px]";

export default function TasksTable({
  tasks,
  selectedTaskId,
  onRowClick,
}: Props) {
  if (tasks.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-36 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No tasks here
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div
        className={`grid ${COL} gap-3 px-4 pb-2 text-[10px] uppercase tracking-widest`}
        style={{ color: "#3a3a3a" }}
      >
        <span>Task</span>
        <span>Status</span>
        <span>Priority</span>
        <span>Deadline</span>
      </div>

      {tasks.map((task) => (
        <TaskTableRow
          key={task._id}
          task={task}
          isSelected={selectedTaskId === task._id}
          onClick={() => onRowClick(task)}
          colClass={COL}
        />
      ))}
    </div>
  );
}
