"use client";

import { useTask } from "@/hook/useTask";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { HoverEffect } from "../ui/card-hover-effect";
import { useTaskModal } from "@/hook/use-task-query";
import axios from "axios";

function TaskPage() {
  const { task, loading, error, refetch } = useTask("all");
  const OpenTask = useTaskModal((state) => state.openTask);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filterTask =
    statusFilter === "ALL"
      ? task
      : task.filter((t) => t.status === statusFilter);

  const totalTask = task.length;
  const inFocus = task.filter((t) => t.status === "IN_FOCUS").length;
  const blockTask = task.filter((t) => t.status === "BLOCKED").length;
  const commitedTask = task.filter((t) => t.status === "COMMITTED").length;

  const KpiCard = [
    { title: "Total Task", value: totalTask },
    { title: "In Focus", value: inFocus },
    { title: "Task Committed", value: commitedTask },
    { title: "Blocked Task", value: blockTask },
  ];

  // =========================
  // VERIFY HANDLER
  // =========================
  const handleVerify = async (taskId: string) => {
    const ratingInput = prompt("Rate this work (1-5):");

    if (!ratingInput) return;

    const qualityRating = Number(ratingInput);

    if (isNaN(qualityRating) || qualityRating < 1 || qualityRating > 5) {
      alert("Quality rating must be between 1 and 5");
      return;
    }

    const reviewNote = prompt("Optional review note:");

    try {
      await axios.post(`/api/tasks/${taskId}/verify`, {
        qualityRating,
        reviewNote,
      });

      alert("Task verified successfully ✅");
      await refetch();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Verification failed");
    }
  };

  // =========================
  // SEND BACK HANDLER
  // =========================
  const handleSendBack = async (taskId: string) => {
    const note = prompt("Reason for sending back:");

    if (!note) return;

    try {
      await axios.post(`/api/tasks/${taskId}/reject`, {
        reviewNote: note,
      });

      alert("Task sent back 🔁");
      await refetch();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Send back failed");
    }
  };

  if (loading)
    return (
      <p className="min-h-screen text-white flex items-center justify-center">
        Loading...
      </p>
    );

  if (error)
    return (
      <p className="text-center text-white text-4xl">Failed to fetch task</p>
    );

  return (
    <>
      <div className="space-y-1 mt-5">
        <Button
          className="rounded-2xl ml-[1200px] px-6 py-2"
          onClick={OpenTask}
        >
          Task Create
        </Button>

        {/* KPI CARDS */}
        <div className="w-full mt-10">
          <HoverEffect items={KpiCard} className="py-0" />
        </div>

        {/* FILTER BUTTONS */}
        <div className="flex gap-6 mt-12 ml-4">
          {[
            "ALL",
            "IN_FOCUS",
            "COMMITTED",
            "BLOCKED",
            "PROOF_SUBMITTED",
            "VERIFIED",
          ].map((status) => (
            <Button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-2xl px-6 py-2 ${
                statusFilter === status
                  ? "bg-white text-black"
                  : "bg-black text-white"
              }`}
            >
              {status}
            </Button>
          ))}
        </div>

        {/* TASK TABLE */}
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden mt-6">
          <table className="w-full text-left text-sm text-zinc-300">
            <thead className="bg-zinc-800 text-zinc-400 uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Deadline</th>
                <th className="px-6 py-4">Time Spent</th>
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

                  <td className="px-6 py-4">{t.status}</td>

                  <td className="px-6 py-4">{t.priority}</td>

                  <td className="px-6 py-4">
                    {t.deadline
                      ? new Date(t.deadline).toLocaleDateString()
                      : "-"}
                  </td>

                  <td className="px-6 py-4">{t.actualMinutes || 0} mins</td>

                  <td className="px-6 py-4 flex gap-3">
                    <Button size="sm" onClick={() => OpenTask(t._id)}>
                      View
                    </Button>

                    {t.status === "PROOF_SUBMITTED" && (
                      <>
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-400 text-black"
                          onClick={() => handleVerify(t._id)}
                        >
                          Verify
                        </Button>

                        <Button
                          size="sm"
                          className="bg-red-500 hover:bg-red-400 text-black"
                          onClick={() => handleSendBack(t._id)}
                        >
                          Send Back
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default TaskPage;
