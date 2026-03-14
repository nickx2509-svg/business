"use client";

import { Task } from "@/hook/useTask";
import TaskRow from "./TaskRow";

type Props = {
  tasks: Task[];
  refetch: () => void;
};

export default function TaskList({ tasks, refetch }: Props) {
  if (tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 bg-[#2a2a2a] rounded-xl">
        <p className="text-muted text-[13px]">No tasks today</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <TaskRow key={task._id} task={task} refetch={refetch} />
      ))}
    </div>
  );
}
