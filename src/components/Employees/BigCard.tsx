"use client";

import React, { useState } from "react";
import OverDueCard from "./BigcardsFiles/OverDueCard";
import FocusCard from "./BigcardsFiles/FocusCard";
import PendingCard from "./BigcardsFiles/PendingCard";
import useEmployeeBigCard from "../../hook/useEmployeeBigCard";

function BigCard() {
  const { data, loading, error } = useEmployeeBigCard();
  console.log(data);
  const [openSection, setOpenSection] = useState<
    "focus" | "overdue" | "pending" | null
  >(null);

  const toggleSection = (section: "focus" | "overdue" | "pending") => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!data) {
    return <div>No Data</div>;
  }

  return (
    <div className="space-y-4">
      {/* Focus */}

      {data.focusTask && (
        <>
          <button
            onClick={() => toggleSection("focus")}
            className="w-full flex items-center justify-between p-4 rounded-xl border border-[#438BF7]/20"
          >
            <span>In Focus</span>
            <span
              className={`transition-transform ${
                openSection === "focus" ? "rotate-180" : ""
              }`}
            >
              ▼
            </span>
          </button>

          {openSection === "focus" && <FocusCard task={data.focusTask} />}
        </>
      )}

      {/* Pending */}

      {data.pendingTasks.length > 0 && (
        <>
          <button
            onClick={() => toggleSection("pending")}
            className="w-full flex items-center justify-between p-4 rounded-xl border border-white/10"
          >
            <span>Pending ({data.pendingTasks.length})</span>
            <span
              className={`transition-transform ${
                openSection === "pending" ? "rotate-180" : ""
              }`}
            >
              ▼
            </span>{" "}
          </button>

          {openSection === "pending" && (
            <PendingCard tasks={data.pendingTasks} />
          )}
        </>
      )}

      {/* Overdue */}

      {data.overdueTask && (
        <>
          <button
            onClick={() => toggleSection("overdue")}
            className="w-full flex items-center justify-between p-4 rounded-xl border border-red-500/20"
          >
            <div className="flex items-center gap-2">
              <span>Overdue</span>

              <div className="h-2 w-2 rounded-full bg-red-500" />
            </div>
            <span
              className={`transition-transform ${
                openSection === "overdue" ? "rotate-180" : ""
              }`}
            >
              ▼
            </span>{" "}
          </button>

          {openSection === "overdue" && (
            <OverDueCard
              task={data.overdueTask}
              state={data.overdueTask.overdueState}
            />
          )}
        </>
      )}
    </div>
  );
}

export default BigCard;
