"use client";
import { useState } from "react";
import { useTopContributors } from "../../hook/useTopContributors";
type Props = {
  type: "employee" | "team";
  filter: string;
};

export default function TopContributorsTable({ type, filter }: Props) {
  const { data } = useTopContributors();
  console.log("TOP CONTRIBUTORS DATA");
  console.log(data);

  const employeeTasks = data?.employeeTasks || [];
  const employeeFocus = data?.employeeFocus || [];
  const employeeImproved = data?.employeeImproved || [];

  let tableData = [];

  if (filter === "Tasks Done") {
    tableData = employeeTasks;
  }

  if (filter === "Focus Time") {
    tableData = employeeFocus;
  }

  if (filter === "Most Improved") {
    tableData = employeeImproved;
  }
  if (tableData.length === 0 && type === "employee") {
    return (
      <div className="mt-8 text-center text-[#A8A29E]">
        No employee data available
      </div>
    );
  }

  if (tableData.length === 0 && type === "team") {
    return (
      <div className="mt-8 text-center text-[#A8A29E]">
        No team data available
      </div>
    );
  }

  const teamCompletion = data?.teamCompletion || [];
  const teamTasks = data?.teamTasks || [];

  let teamData = [];

  if (filter === "Completion") {
    teamData = teamCompletion;
  }

  if (filter === "Tasks Done") {
    teamData = teamTasks;
  }
  return (
    <div className="mt-6">
      {type === "employee" ? (
        <>
          {/* HEADER */}

          <div
            className="
              px-2
              grid
              grid-cols-[50px_1fr_80px_80px_80px]
              text-xs
              text-[#A8A29E]
            "
          >
            <div className="text-center">Rank</div>
            <div>Employee</div>
            <div className="text-center">Score</div>
            <div className="text-center">Change</div>
            <div className="text-center">Tasks</div>
          </div>

          <div className="mx-4 mt-3 h-px bg-[#444341]" />

          {/* ROW 1 */}

          {tableData.map((item, index) => (
            <div
              key={item.name}
              className="
      px-2
      py-3
      font-sans
      grid
      grid-cols-[50px_1fr_80px_80px_80px]
      items-center
      text-sm
    "
            >
              <div className="flex justify-center">
                {index === 0
                  ? "🥇"
                  : index === 1
                    ? "🥈"
                    : index === 2
                      ? "🥉"
                      : index + 1}
              </div>

              <div>{item.name}</div>

              <div className="text-center">{item.score}%</div>

              <div
                className={`text-center ${
                  item.change > 0
                    ? "text-green-500"
                    : item.change < 0
                      ? "text-red-500"
                      : "text-yellow-500"
                }`}
              >
                {item.change > 0
                  ? `↑${item.change}%`
                  : item.change < 0
                    ? `↓${Math.abs(item.change)}%`
                    : "—"}
              </div>

              <div className="text-center">{item.tasks}</div>
            </div>
          ))}
          {/* HEADER */}

          {/* ROWS */}
        </>
      ) : (
        <>
          <div
            className="
              px-2
              grid
              grid-cols-[50px_1fr_80px_80px_80px]
              text-xs
              text-[#A8A29E]
            "
          >
            <div className="text-center">Rank</div>
            <div>Team</div>
            <div className="text-center">Score</div>
            <div className="text-center">Change</div>
            <div className="text-center">Members</div>
            <div className="mx-4 mt-3 h-px bg-[#444341]" />
          </div>
          {teamData.map((item, index) => (
            <div
              key={item.name}
              className="
                px-2
                py-3
                grid
                grid-cols-[50px_1fr_80px_80px_80px]
                items-center
                text-sm
              "
            >
              <div className="flex justify-center">
                {index === 0
                  ? "🥇"
                  : index === 1
                    ? "🥈"
                    : index === 2
                      ? "🥉"
                      : index + 1}
              </div>

              <div>{item.name}</div>

              <div className="text-center">{item.score}%</div>

              <div
                className={`text-center ${
                  item.change > 0
                    ? "text-green-500"
                    : item.change < 0
                      ? "text-red-500"
                      : "text-yellow-500"
                }`}
              >
                {item.change > 0
                  ? `↑${item.change}%`
                  : item.change < 0
                    ? `↓${Math.abs(item.change)}%`
                    : "—"}
              </div>

              <div className="text-center">{item.members}</div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
