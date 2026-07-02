"use client";
import { ChevronDown } from "lucide-react";
import React, { useState } from "react";
import RecentEmployeeActivityTable from "./RecentEmployeeActivityTable";
import useEmployeeRecentActivity from "../../hook/useEmployeeRecentActivity";

function RecentActivityEmployee() {
  const { data, loading } = useEmployeeRecentActivity();
  const [open, setOpen] = useState(false);
  const [activityFilter, setActivityFilter] = useState("Week");
  if (loading) {
    return <div>Loading...</div>;
  }

  if (!data) {
    return <div>No Data</div>;
  }
  return (
    <>
      <div>
        <h2 className="text-[24px] font-heading font-medium text-[#F5F3EF]">
          Recent Activity
        </h2>
        <div className="w-full relative mt-8 bg-[#272724] border-default p-10 border rounded-2xl h-[700px] ">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg">
              Recent Activity ({activityFilter})
            </h2>
            <button
              onClick={() => setOpen(!open)}
              className="
        h-8
        w-8
        rounded-lg
        hover:bg-[#171714]
        flex
        items-center
        justify-center
      "
            >
              <ChevronDown size={16} />
            </button>
            {open && (
              <div
                className="
      absolute
      top-14
      right-5
      w-36
      bg-[#1E1E1E]
      border
      border-default
      rounded-xl
      overflow-hidden
      z-50
    "
              >
                <button
                  onClick={() => {
                    setActivityFilter("Today");
                    setOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-[#438BF7]"
                >
                  Today
                </button>

                <button
                  onClick={() => {
                    setActivityFilter("Week");
                    setOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-[#438BF7]"
                >
                  Week
                </button>

                <button
                  onClick={() => {
                    setActivityFilter("Month");
                    setOpen(false);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-[#438BF7]"
                >
                  Month
                </button>
              </div>
            )}
          </div>
          <RecentEmployeeActivityTable
            activities={
              activityFilter === "Today"
                ? data?.todayActivities || []
                : activityFilter === "Week"
                  ? data?.weekActivities || []
                  : data?.monthActivities || []
            }
          />{" "}
        </div>
      </div>
    </>
  );
}

export default RecentActivityEmployee;
