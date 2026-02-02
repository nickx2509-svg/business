"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";

type Task = {
  _id: string;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  projectId: string | null;
  project?: {
    name: string;
  };
};

function TaskPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create Task modal state
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  // 🔹 Fetch all tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/api/task");
      setTasks(data);
    } catch (err: any) {
      setError("Unable to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // 🔹 Create task
  const createTask = async () => {
    if (!title.trim()) return;

    try {
      setCreating(true);

      await axios.post("/api/task", {
        title,
        projectId: null,
      });

      setTitle("");
      setOpen(false);
      fetchTasks();
    } catch (err) {
      alert("Failed to create task");
    } finally {
      setCreating(false);
    }
  };

  // 🔹 Group tasks by project
  const groupedTasks = tasks.reduce<Record<string, Task[]>>((acc, task) => {
    const key = task.project?.name || "No Project";
    if (!acc[key]) acc[key] = [];
    acc[key].push(task);
    return acc;
  }, {});

  if (loading) {
    return <div className="p-6 text-gray-500">Loading tasks...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Tasks</h1>
          <p className="text-sm text-gray-500">All tasks in this company</p>
        </div>

        <button
          onClick={() => setOpen(true)}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition"
        >
          + Create Task
        </button>
      </div>

      {/* Task list */}
      {Object.keys(groupedTasks).length === 0 && (
        <p className="text-gray-500">No tasks yet.</p>
      )}

      {Object.entries(groupedTasks).map(([projectName, tasks]) => (
        <div key={projectName} className="space-y-3">
          <h2 className="text-lg font-medium text-gray-800">{projectName}</h2>

          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="flex items-center justify-between rounded-lg border bg-white px-4 py-3 hover:shadow-sm transition"
              >
                <span className="text-sm font-medium">{task.title}</span>

                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    task.status === "DONE"
                      ? "bg-green-100 text-green-700"
                      : task.status === "IN_PROGRESS"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Create Task Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-xl bg-white p-6 space-y-5">
            <h2 className="text-lg font-semibold">Create Task</h2>

            <input
              type="text"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={createTask}
                disabled={creating}
                className="rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-gray-800 disabled:opacity-50 transition"
              >
                {creating ? "Creating..." : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskPage;
