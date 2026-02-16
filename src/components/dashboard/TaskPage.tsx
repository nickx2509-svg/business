"use client";
import { useTask } from "@/hook/useTask";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { HoverEffect } from "../ui/card-hover-effect";
import { useTaskModal } from "@/hook/use-task-query";

function TaskPage() {
  const { task, loading, error, refetch } = useTask("all");
  const OpenTask = useTaskModal((state) => state.openTask);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const filterTask =
    statusFilter === "ALL"
      ? task
      : task.filter((t) => t.status === statusFilter);

  if (loading)
    return (
      <p className="min-h-screen  text-white flex items-center justify-center">
        Loading...
      </p>
    );
  if (error)
    return (
      <p className="text-center text-white text-4xl">Failed to fetch task</p>
    );
  const totalTask = task.length;
  const inFocus = task.filter((t) => t.status === "IN_FOCUS").length;
  const blockTask = task.filter((t) => t.status === "BLOCKED").length;
  const commitedTask = task.filter((t) => t.status === "COMMITTED").length;
  const KpiCard = [
    {
      title: "Total Task" as string,
      value: totalTask,
      description: totalTask.toString(),
    },
    {
      title: "In Focus" as string,
      value: inFocus,
    },
    {
      title: "Task Committed" as string,
      value: commitedTask,
    },
    {
      title: "Blocked Task" as string,
      value: blockTask,
    },
  ];
  return (
    <>
      <div className="space-y-1 mt-5">
        <Button
          className="rounded-2xl ml-[1200px] px-6 py-2 "
          onClick={OpenTask}
        >
          Task Create
        </Button>
        <div className="w-full mt-10">
          <HoverEffect items={KpiCard} className="py-0" />
        </div>
        <div className="flex gap-6 mt-12 ml-4">
          {["ALL", "IN_FOCUS", "COMMITTED", "BLOCKED"].map((status) => (
            <Button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-2xl px-6 py-2 ${statusFilter === status ? "bg-white text-black" : "bg-black text-white"}`}
            >
              {status}
            </Button>
          ))}
          <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
            <table className="w-full text-left text-sm text-zinc-300">
              <thead className="bg-zinc-800 text-zinc-400 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Deadline</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filterTask.map((t) => (
                  <tr
                    key={t._id}
                    className="border-t border-zinc-800 hover:bg-zinc-800 transition"
                  >
                    <td className="px-6 py-4 font-medium text-white">
                      {t.title}
                    </td>

                    <td className="px-6 py-4">status: status={t.status}</td>

                    <td className="px-6 py-4">
                      Priority: priority={t.priority}
                    </td>

                    <td className="px-6 py-4">
                      {t.deadline
                        ? new Date(t.deadline).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="px-6 py-4">
                      <Button size="sm" onClick={() => OpenTask(t._id)}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default TaskPage;
