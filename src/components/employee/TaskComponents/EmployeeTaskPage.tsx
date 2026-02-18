"use client";

import { HoverEffect } from "@/components/ui/card-hover-effect";
import { useTask } from "@/hook/useTask";
import React from "react";

function EmployeeTaskPage() {
  const { task, loading, error } = useTask("today");

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  const Kpicard = [
    {
      id: "inbox",
      title: "INBOX",
      description: `${task.length}`,
      link: "#",
    },
    {
      id: "committed",
      title: "COMMITTED",
      description: `${task.length}`,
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
    </>
  );
}

export default EmployeeTaskPage;
