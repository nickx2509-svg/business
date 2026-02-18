"use client";

import { useTask } from "@/hook/useTask";
import TaskCard from "./TaskCard";

type Props = {
  selectedTask: any;
  onSelect: (task: any) => void;
};

export default function TaskListPanel({ selectedTask, onSelect }: Props) {
  const { task, loading, error } = useTask("today");
  console.log("onSelect:", onSelect);

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">{error}</div>;

  return (
    <div className="w-1/4 bg-black border-r border-gray-800 p-4 overflow-y-auto">
      {task.map((t) => (
        <TaskCard
          key={t._id}
          task={t}
          isActive={selectedTask?._id === t._id}
          onClick={() => onSelect(t)}
        />
      ))}
    </div>
  );
}
