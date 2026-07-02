"use client";
import React from "react";
import EmployeeStatsCard from "./EmployeeStatsCard";
import useEmployeeStats from "../../hook/useEmployeeStats";

function EmployeeStates() {
  const { data, loading, error } = useEmployeeStats();
  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!data) {
    return <div>No Data</div>;
  }
  const stats = [
    {
      title: "Assigned Tasks",
      value: data?.assignedTasks,
    },
    {
      title: "Completed This Week",
      value: data?.completedThisWeek,
    },
    {
      title: "Overdue Tasks",
      value: data?.overdueTasks,
    },
    {
      title: "Focus Hours",
      value: data?.focusHours,
    },
  ];
  return (
    <>
      <div className="py-12">
        <h2 className="text-[24px] font-heading font-medium text-[#F5F3EF] mb-6">
          Work Overview
        </h2>
        <div className="grid grid-cols-4 gap-4">
          {" "}
          {stats.map((stat) => (
            <EmployeeStatsCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export default EmployeeStates;
