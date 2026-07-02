"use client";
import React from "react";
import useEmployeeUpcomingDeadlines from "../../hook/useEmployeeUpcomingDeadlines";

function UpcomingDeadlineTableEmployee() {
  const { data, loading, error } = useEmployeeUpcomingDeadlines();
  const deadlines = data?.deadlines || [];

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>ERROR:{error}</div>;
  }

  if (deadlines.length === 0) {
    return (
      <div className="mt-8 text-center text-[#A8A29E]">
        No upcoming deadlines
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-4">
      {deadlines.map((item, index) => (
        <div
          key={index}
          className="
            p-4
            rounded-xl
            bg-white/[0.03]
            border
            border-white/[0.06]
            hover:border-[#438BF7]/30
            transition-all
            duration-200
            cursor-pointer
          "
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
                {item.taskTitle}
              </h3>

              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="text-sm text-[#A8A29E]">
                  Assigned By: {item.assignedBy}
                </span>

                <span
                  className={`
                    px-2
                    py-1
                    rounded-full
                    text-[10px]
                    font-medium
                    ${
                      item.priority === "HIGH"
                        ? "bg-red-500/10 text-red-400"
                        : item.priority === "MEDIUM"
                          ? "bg-yellow-500/10 text-yellow-400"
                          : "bg-green-500/10 text-green-400"
                    }
                  `}
                >
                  {item.priority}
                </span>

                <span
                  className="
                    px-2
                    py-1
                    rounded-full
                    text-[10px]
                    font-medium
                    bg-[#438BF7]/10
                    text-[#438BF7]
                  "
                >
                  {item.status}
                </span>
              </div>
            </div>

            <div
              className="
                px-3
                py-1.5
                rounded-full
                text-xs
                font-medium
                bg-[#438BF7]/10
                text-[#438BF7]
              "
            >
              {new Date(item.deadline).toLocaleDateString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default UpcomingDeadlineTableEmployee;
