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
    <>
      <div className="flex gap-6 border-b pb-3">
        <button className="text-sm font-medium">Inbox</button>

        <button className="text-sm font-medium">In Focus</button>

        <button className="text-sm font-medium">History</button>
      </div>
    </>
  );
}

export default EmployeeTaskPage;
