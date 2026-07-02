import React from "react";
import useUpcomingDeadlines from "../../hook/useUpcomingDeadline";
type Props = {
  filter: string;
};
function UpcomingDeadlineTable({ filter }: Props) {
  const { data, loading } = useUpcomingDeadlines();

  const employeeDeadlines = data?.employeeDeadlines || [];

  const teamDeadlines = data?.teamDeadlines || [];

  let deadlines = [];

  if (filter === "Employee") {
    deadlines = employeeDeadlines;
  }

  if (filter === "Team") {
    deadlines = teamDeadlines;
  }

  if (loading) {
    return <div className="mt-8">Loading...</div>;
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
          transition
        "
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
                {item.taskTitle}
              </h3>

              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="text-sm text-[#A8A29E]">
                  {filter === "Employee"
                    ? item.employeeName
                    : `${item.teamName} Team`}
                </span>

                <span
                  className="
                  px-2
                  py-1
                  rounded-full
                  text-[10px]
                  font-medium
                  bg-red-500/10
                  text-red-400
                "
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

export default UpcomingDeadlineTable;
