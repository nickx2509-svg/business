"use client";

import { useState } from "react";
import { useReports } from "@/hook/useReports";
import ReportsHeader from "./ReportsHeader";
import ReportsTable from "./ReportsTable";
import TaskTableSkeleton from "../skeletons/TaskTableSkeleton";

type Props = {
  role: string;
  name: string;
};

export default function ReportsMain({ role, name }: Props) {
  const { tasks, loading, error } = useReports();
  const [filter, setFilter] = useState("all");

  const filtered = tasks.filter((t) => {
    if (filter === "all") return true;
    if (filter === "verified") return t.status === "VERIFIED";
    if (filter === "rejected") return t.status === "REJECTED";
    if (filter === "overdue")
      return (
        t.deadline !== "—" && t.status !== "VERIFIED" && t.status !== "CLOSED"
      );
    return true;
  });

  const showAssignee = role === "ADMIN" || role === "MANAGER";

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <ReportsHeader role={role} tasks={filtered} loading={loading} />

      {/* filter tabs */}
      <div
        className="flex gap-1 mb-5 p-1 rounded-xl w-fit"
        style={{ background: "#1a1a1a" }}
      >
        {[
          { key: "all", label: `All (${tasks.length})` },
          {
            key: "verified",
            label: `Verified (${tasks.filter((t) => t.status === "VERIFIED").length})`,
          },
          {
            key: "rejected",
            label: `Rejected (${tasks.filter((t) => t.status === "REJECTED").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className="px-3 py-1.5 rounded-lg text-[12px] transition-colors"
            style={{
              background: filter === tab.key ? "#2a2a2a" : "transparent",
              color: filter === tab.key ? "#ececec" : "#555",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && <TaskTableSkeleton />}

      {error && (
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      )}

      {!loading && !error && (
        <ReportsTable tasks={filtered} showAssignee={showAssignee} />
      )}
    </div>
  );
}
