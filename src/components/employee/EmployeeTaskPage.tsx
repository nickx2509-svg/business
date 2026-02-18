"use client";

import { useState } from "react";
import TaskListPanel from "./TaskListPanel";
import TaskDetailPanel from "./TaskDetailPanel";
import TaskLast from "./TaskLast";

export default function EmployeeTaskPage() {
  const [selectedTask, setSelectedTask] = useState<any>(null);

  return (
    <div className="flex h-[calc(100vh-64px)]">
      <TaskListPanel selectedTask={selectedTask} onSelect={setSelectedTask} />

      <TaskDetailPanel task={selectedTask} />

      <TaskLast />
    </div>
  );
}
