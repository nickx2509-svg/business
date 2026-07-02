"use client";
import React, { useState } from "react";
import DashboardCard from "./DashboardCard";
import { useAdminDashboard } from "../../hook/useAdminDashboard";
import TopContributors from "./TopContributors";
import RecentActivity from "./RecentActivity";
import UpcomingDeadline from "./UpcomingDeadline";

function AdminDashboard({ name }: { name: string }) {
  const now = new Date();

  const greeting =
    now.getHours() < 12
      ? "Good Morning"
      : now.getHours() < 17
        ? "Good Afternoon"
        : now.getHours() < 21
          ? "Good Evening"
          : "Good Night";

  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
  const [taskFilter, setTaskFilter] = useState("IN_FOCUS");
  const taskTitleMap = {
    ALL_TASKS: "All Tasks",
    QUEUED: "Queued",
    COMMITTED: "Committed",
    IN_FOCUS: "In Focus",
    BLOCKED: "Blocked",
  };

  const [reviewFilter, setReviewFilter] = useState("Today");

  const [teamFilter, setTeamFilter] = useState("Week");

  const [activityFilter, setActivityFilter] = useState("Today");
  const { data } = useAdminDashboard();
  console.log("DASHBOARD DATA:");
  console.log(data);
  return (
    <>
      <div className="flex flex-col gap-1 p-4">
        <h1 className="text-[32px] text-lg text-[#F5F3EF] font-heading font-medium">
          {greeting}, {name}!
        </h1>
        <p className="text-[15px] text-sm font-sans text-[#A8A29E] ">
          {formattedDate} · {formattedTime}
        </p>
      </div>

      <div className="mt-12   ">
        <div className="grid grid-cols-4 gap-5">
          <DashboardCard
            subtitle={data?.taskInsight.text}
            subtitleType={data?.taskInsight.type}
            value={
              taskFilter === "QUEUED"
                ? (data?.taskStatus.queued ?? 0)
                : taskFilter === "COMMITTED"
                  ? (data?.taskStatus.committed ?? 0)
                  : taskFilter === "IN_FOCUS"
                    ? (data?.taskStatus.inFocus ?? 0)
                    : (data?.taskStatus.blocked ?? 0)
            }
            title={`Tasks (${taskTitleMap[taskFilter as keyof typeof taskTitleMap]})`}
            options={["QUEUED", "COMMITTED", "IN_FOCUS", "BLOCKED"]}
            selected={taskFilter}
            onChange={setTaskFilter}
          />

          <DashboardCard
            title={`Review Pending (${reviewFilter})`}
            value={data?.pendingReview.total ?? 0}
            options={["Today", "Week", "Month"]}
            selected={reviewFilter}
            onChange={setReviewFilter}
          />

          <DashboardCard
            title={`Team Performance (${teamFilter})`}
            value={`${data?.teamPerformance.completionRate ?? 0}%`}
            options={["Today", "Week", "Month", "Quarter"]}
            selected={teamFilter}
            onChange={setTeamFilter}
          />

          <DashboardCard
            title={`Activity (${activityFilter})`}
            value={data?.todayActivity.createdToday ?? 0}
            options={["Today", "Yesterday", "Week", "Month"]}
            selected={activityFilter}
            onChange={setActivityFilter}
          />
        </div>
      </div>
      <div className="mt-26">
        <TopContributors />
      </div>
      <div className="mt-26">
        <RecentActivity />
      </div>
      <div className="mt-26">
        <UpcomingDeadline />
      </div>
    </>
  );
}

export default AdminDashboard;
