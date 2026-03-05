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
      await axios.post(`/api/tasks/${taskId}/commit`);
      alert("Committed successfully");
    } catch (error: any) {
      console.log("Error committing task", error);
      alert(error?.response?.data?.error || "Commit failed");
    }
  };

  const handleStartFocus = async (taskId: string) => {
    try {
      await axios.post(`/api/tasks/${taskId}/start-focus`);
      alert("Focus started");
    } catch (err: any) {
      console.log(err);
      alert(err?.response?.data?.err || "Focus failed");
    }
  };

  const handleStopFocus = async (taskId: string) => {
    try {
      await axios.post(`/api/tasks/${taskId}/stop-focus`);
      refetch();
      alert("Focus stopped");
    } catch (err: any) {
      console.log(err);
      alert(err?.response?.data?.err || "Focus failed");
    }
  };

  const handleSubmit = async (
    taskId: string,
    file: File | null,
    note: string
  ) => {
    if (!file) {
      alert("Please select a file");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("note", note);

      await axios.post(`/api/tasks/${taskId}/submit-proof`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      await refetch();
      alert("Proof submitted successfully");
    } catch (error: any) {
      console.log(error);
      alert(error?.response?.data?.message || "Submit failed");
    }
  };

  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [note, setNote] = React.useState("");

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

                  <div className="flex flex-col gap-3 w-full">

                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        setSelectedFile(e.target.files?.[0] || null)
                      }
                      className="text-sm text-white"
                    />

                    <textarea
                      placeholder="Add note about the work..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="border border-[#444] bg-black p-2 rounded"
                    />

                    <Button
                      onClick={() => handleSubmit(t._id, selectedFile, note)}
                      className="px-6 py-2 bg-blue-500 text-white hover:bg-blue-400 rounded-lg"
                    >
                      Submit Proof
                    </Button>

                  </div>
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