"use client";
import { useTask } from "@/hook/useTask";
import React from "react";
import { Button } from "../ui/button";

function EmployeeTaskPage() {
  const { task, error, loading, refetch } = useTask("today");
  if (loading) {
    return (
      <p className="min-h-screen  text-white flex items-center justify-center">
        Loading...
      </p>
    );
  }
  if (error) {
    return (
      <p className="text-center text-white text-4xl">Failed to fetch task</p>
    );
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Task</h1>
        <Button onClick={refetch}>Refresh</Button>
      </div>
      {task.length === 0 && <p className="text-4xl font-bold">No task found</p>}
      <div className="space-y-3">
        {task.map((tasks) => (
          <div
            key={tasks._id}
            className="rounded-2xl border border-white/5 bg[#080808] p-4 "
          >
            <p className="font-bold text-lg">{tasks.title}</p>
            <p className="text-sm text-gray-400">
              Status: {tasks.status} | Priority: {tasks.priority}{" "}
            </p>
            {tasks.deadline && (
              <p className="text-xs text-gray-500">
                Deadline: {new Date(tasks.deadline).toLocaleString()}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default EmployeeTaskPage;
