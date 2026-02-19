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

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;
  const commitedCount = task.filter((t) => t.status === "COMMITTED").length;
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
      description: `${task.length}`,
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
            className="border flex flex-col space-y-4 p-4 rounded-lg bg-black border-[#333]"
          >
            <p className="font-bold text-2xl">{t.title}</p>
            <p className="text-sm text-gray-400">Priority: {t.priority}</p>
            <p className="text-sm text-gray-400">Status: {t.status}</p>

            {t.status === "QUEUED" && (
              <Button
                onClick={() => handleCommit(t._id)}
                className="bg-white hover:bg-white/5 text-black"
              >
                Commit
              </Button>
            )}
            {t.status === "COMMITTED" && (
              <button className="bg-white hover:bg-white/5 py-3 text-black">
                Start focus
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

export default EmployeeTaskPage;
