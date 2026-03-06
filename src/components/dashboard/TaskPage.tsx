"use client";

import { useTask } from "@/hook/useTask";
import { useTaskEvent } from "@/hook/useTaskEvent";
import React, { useState } from "react";
import { Button } from "../ui/button";
import { HoverEffect } from "../ui/card-hover-effect";
import { useTaskModal } from "@/hook/use-task-query";
import axios from "axios";

function TaskPage() {
  const { task, loading, error, refetch } = useTask("all");
  const OpenTask = useTaskModal((state) => state.openTask);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const { events, loading: eventsLoading } = useTaskEvent(selectedTaskId || "");

  const filterTask =
    statusFilter === "ALL"
      ? task
      : task.filter((t) => t.status === statusFilter);

  const totalTask = task.length;
  const inFocus = task.filter((t) => t.status === "IN_FOCUS").length;
  const blockTask = task.filter((t) => t.status === "BLOCKED").length;
  const commitedTask = task.filter((t) => t.status === "COMMITTED").length;

  const KpiCard = [
    { title: "Total Task", description: totalTask.toString() },
    { title: "In Focus", description: inFocus.toString() },
    { title: "Task Committed", description: commitedTask.toString() },
    { title: "Blocked Task", description: blockTask.toString() },
  ];

  const handleVerify = async (taskId: string) => {
    const ratingInput = prompt("Rate this work (1-5)");
    if (!ratingInput) return;

    const qualityRating = Number(ratingInput);
    const reviewNote = prompt("Optional review note");

    try {
      await axios.post(`/api/tasks/${taskId}/verify`, {
        qualityRating,
        reviewNote,
      });

      alert("Task verified");
      refetch();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Verification failed");
    }
  };

  const handleSendBack = async (taskId: string) => {
    const note = prompt("Reason for sending back");
    if (!note) return;

    try {
      await axios.post(`/api/tasks/${taskId}/reject`, {
        reviewNote: note,
      });

      alert("Task sent back");
      refetch();
    } catch (error: any) {
      alert(error?.response?.data?.message || "Send back failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen text-white flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-center text-white text-3xl">Error loading tasks</p>
    );
  }

  return (
    <>
      <div className="space-y-6 mt-5">
        <Button
          className="rounded-2xl ml-[1200px] px-6 py-2"
          onClick={OpenTask}
        >
          Task Create
        </Button>

        {/* KPI */}
        <div className="w-full mt-10">
          <HoverEffect items={KpiCard} className="py-0" />
        </div>

        {/* FILTER */}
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

        {/* TABLE */}
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden mt-6">
          <table className="w-full text-left text-sm text-zinc-300">
            <thead className="bg-zinc-800 text-zinc-400 uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Deadline</th>
                <th className="px-6 py-4">Time Spent</th>
                <th className="px-6 py-4">Proof</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filterTask.map((t) => {
                const proof = t.proofs?.[t.proofs.length - 1];

                return (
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

                    {/* PROOF */}
                    <td className="px-6 py-4">
                      {proof ? (
                        <Button
                          size="sm"
                          onClick={() => setProofUrl(proof.url)}
                        >
                          View Proof
                        </Button>
                      ) : (
                        "-"
                      )}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4 flex gap-3">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedTaskId(t._id);
                          OpenTask(t._id);
                        }}
                      >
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
                );
              })}
            </tbody>
          </table>
        </div>

        {/* TASK EVENTS TAB */}
        {selectedTaskId && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mt-6">
            <h2 className="text-white text-lg font-semibold mb-4">
              Task Activity
            </h2>

            {eventsLoading ? (
              <p className="text-zinc-400">Loading events...</p>
            ) : events.length === 0 ? (
              <p className="text-zinc-400">No events found</p>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event._id}
                    className="border border-zinc-800 p-4 rounded-xl"
                  >
                    <p className="text-white font-semibold">
                      {event.userId?.name} • {event.type}
                    </p>

                    <p className="text-zinc-400 text-sm">
                      Task: {event.taskId?.title}
                    </p>

                    {event.message && (
                      <p className="text-zinc-300 text-sm mt-2">
                        {event.message}
                      </p>
                    )}

                    <p className="text-zinc-500 text-xs mt-1">
                      {new Date(event.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* PROOF MODAL */}
      {proofUrl && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-black p-4 rounded-xl w-[90%] h-[90%] relative">
            <button
              className="absolute top-3 right-3 text-white text-xl"
              onClick={() => setProofUrl(null)}
            >
              ✕
            </button>

            {proofUrl.includes("/raw/") ? (
              <iframe
                src={proofUrl}
                className="w-full h-full rounded-lg bg-white"
              />
            ) : (
              <img src={proofUrl} className="max-h-full mx-auto rounded-lg" />
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default TaskPage;
