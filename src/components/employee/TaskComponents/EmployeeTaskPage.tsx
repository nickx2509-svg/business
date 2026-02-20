"use client";

import { Button } from "@/components/ui/button";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { useTask } from "@/hook/useTask";
import axios from "axios";

import React from "react";

function EmployeeTaskPage() {
  const { task, loading, error, refetch } = useTask("today");

  const handleCommit = async (taskId: string) => {
    try {
      await axios.post(`/api/tasks/${taskId}/commit`); // ✅ FIXED
      alert("Committed successfully 🔥");
    } catch (error: any) {
      console.log("Error for committing task", error);
      alert(error?.response?.data?.error || "Commit failed");
    }
  };
  const handleStartFocus = async (taskId: string) => {
    try {
      await axios.post(`/api/tasks/${taskId}/start-focus`);
      alert("Focus started");
    } catch (err: any) {
      console.log(err);
      alert(err?.response?.date?.err || "focus failed");
    }
  };
  const handleStopFocus = async (taskId: string) => {
    try {
      await axios.post(`/api/tasks/${taskId}/stop-focus`);
      refetch();
      alert("Focus stop");
    } catch (err: any) {
      console.log(err);
      alert(err?.response?.date?.err || "focus failed");
    }
  };
  const handleSubmit = async (taskId: string, proof?: string) => {
    try {
      await axios.post(`/api/tasks/${taskId}/submit`, { proof });
      await refetch();
      alert("submitted");
    } catch (error) {
      console.log("error", error);
      alert("Task not submitted");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  const commitedCount = task.filter((t) => t.status === "COMMITTED").length;
  const startFocusCount = task.filter((t) => t.status === "IN_FOCUS").length;
  const Kpicard = [
    { id: "inbox", title: "INBOX", description: `${task.length}`, link: "#" },
    {
      id: "committed",
      title: "COMMITTED",
      description: `${commitedCount}`,
      link: "#",
    },
    {
      id: "focus",
      title: "IN_FOCUS",
      description: `${startFocusCount}`,
      link: "#",
    },
    {
      id: "completed",
      title: "COMPLETED",
      description: `${task.length}`,
      link: "#",
    },
  ];

  return (
    <>
      <div className="font-semibold flex flex-col space-y-6 text-3xl mt-3 ml-5">
        Mission control
        <p className="text-sm text-gray-300 mt-3 mr-4">
          Your daily operations and focus mission.
        </p>
      </div>

      <div className="text-center mt-20">
        <HoverEffect items={Kpicard} />
      </div>

      <div className="border p-3 rounded-xl mx-5 mt-20 space-y-4">
        {task.map((t) => (
          <div
            key={t._id}
            className="border flex flex-col justify-between p-6 rounded-xl bg-black border-[#333] hover:border-white/30 transition-all duration-300"
          >
            {/* Task Info */}
            <div className="space-y-2">
              <p className="font-bold text-2xl">{t.title}</p>
              <p className="text-sm text-gray-400">Priority: {t.priority}</p>
              <p className="text-sm text-gray-400">Status: {t.status}</p>
            </div>

            {/* Action Area */}
            <div className="flex justify-end mt-6">
              {t.status === "QUEUED" && (
                <Button
                  onClick={() => handleCommit(t._id)}
                  className="px-6 py-2 bg-white text-black hover:bg-gray-200 rounded-lg"
                >
                  Commit
                </Button>
              )}

              {t.status === "COMMITTED" && (
                <Button
                  onClick={() => handleStartFocus(t._id)}
                  className="px-6 py-2 bg-green-500 text-black hover:bg-green-400 rounded-lg"
                >
                  Start Focus
                </Button>
              )}

              {t.status === "IN_FOCUS" && (
                <div className="flex gap-3">
                  <Button
                    onClick={() => handleStopFocus(t._id)}
                    className="px-6 py-2 bg-red-500 text-black hover:bg-red-400 rounded-lg"
                  >
                    Stop Focus
                  </Button>

                  {t.proofRequired ? (
                    <Button
                      onClick={() => {
                        const proof = prompt("Enter proof link or note:");
                        if (proof) handleSubmit(t._id, proof);
                      }}
                      className="px-6 py-2 bg-blue-500 text-white hover:bg-blue-400 rounded-lg"
                    >
                      Submit Proof
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleSubmit(t._id)}
                      className="px-6 py-2 bg-green-500 text-white hover:bg-green-400 rounded-lg"
                    >
                      Mark Done
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default EmployeeTaskPage;
