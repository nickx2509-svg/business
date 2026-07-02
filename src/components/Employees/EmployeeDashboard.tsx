import React from "react";
import BigCard from "./BigCard";
import EmployeeStates from "./EmployeeStats";
import RecentActivityEmployee from "./RecentActivityEmployee";
import UpcomingDeadlineEmployee from "./UpcomingDeadlineEmployee";

function EmployeeDashboard({ name }: { name: string }) {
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

      <div className="mt-8 p-4">
        <BigCard />
      </div>

      <div className="mt-12 p-4">
        <EmployeeStates />
      </div>
      <div className="mt-12 p-4">
        <RecentActivityEmployee />
      </div>
      <div className="mt-12 p-4">
        <UpcomingDeadlineEmployee />
      </div>
    </>
  );
}

export default EmployeeDashboard;
