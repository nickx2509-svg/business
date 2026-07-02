"use client";

import { useEffect, useState } from "react";

import ReportDetailsPanel from "./ReportDetailsPanel";

type Report = {
  id: string;

  title: string;

  description: string;

  type: string;

  health: string;

  progress: number;

  totalTasks: number;

  completed: number;

  blocked: number;

  overdue: number;

  activePeople: number;

  updatedAt: string;
};

type Props = {
  reports: Report[];

  loading: boolean;

  error: string;
  selectedReportId: string | null;
  setSelectedReportId: (id: string) => void;

  onExport: () => void;
};

function ReportTable({
  reports,
  loading,
  error,
  onExport,
  setSelectedReportId,
  selectedReportId,
}: Props) {
  // REMOVE SELECTION IF REPORT DISAPPEARS

  useEffect(() => {
    if (!selectedReportId) return;

    const exists = reports.find((item) => item.id === selectedReportId);

    if (!exists) {
      setSelectedReportId(null);
    }
  }, [reports, selectedReportId]);

  // LOADING

  if (loading) {
    return (
      <div
        className="
          h-[300px]

          rounded-[28px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          flex items-center justify-center
        "
      >
        <p className="text-[#7D7871] text-[14px]">Loading reports...</p>
      </div>
    );
  }

  // ERROR

  if (error) {
    return (
      <div
        className="
          h-[300px]

          rounded-[28px]

          border border-[#3A2A2A]

          bg-[#1B1B19]

          flex items-center justify-center
        "
      >
        <p className="text-[#F28B82] text-[14px]">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex gap-6 items-start">
      {/* LEFT */}

      <div className="flex-1 flex flex-col gap-4">
        {reports.map((report) => {
          const active = selectedReportId === report.id;

          const healthColor =
            report.health === "Healthy"
              ? "#7EDBA8"
              : report.health === "At Risk"
                ? "#F0B84A"
                : "#F28B82";

          return (
            <button
              key={report.id}
              onClick={() => setSelectedReportId(report.id)}
              className={`
                w-full

                rounded-[28px]

                border

                p-6

                text-left

                transition-all duration-200

                ${
                  active
                    ? `
                      border-[#465062]
                      bg-[#202427]
                    `
                    : `
                      border-[#2A2A27]
                      bg-[#1B1B19]
                      hover:bg-[#20201D]
                    `
                }
              `}
            >
              {/* TOP */}

              <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2
                      className="
                        text-[#F5F3EF]
                        text-[20px]
                        font-semibold
                      "
                    >
                      {report.title}
                    </h2>

                    {/* TYPE */}

                    <div
                      className="
                        h-[28px]

                        px-3

                        rounded-full

                        border border-[#343431]

                        bg-[#242421]

                        flex items-center
                      "
                    >
                      <span
                        className="
                          text-[#B0AAA2]
                          text-[11px]
                        "
                      >
                        {report.type}
                      </span>
                    </div>

                    {/* HEALTH */}

                    <div
                      style={{
                        background: `${healthColor}12`,
                        borderColor: `${healthColor}22`,
                      }}
                      className="
                        h-[28px]

                        px-3

                        rounded-full

                        border

                        flex items-center
                      "
                    >
                      <span
                        style={{
                          color: healthColor,
                        }}
                        className="
                          text-[11px]
                          font-medium
                        "
                      >
                        {report.health}
                      </span>
                    </div>
                  </div>

                  {/* DESC */}

                  <p
                    className="
                      text-[#8A847B]
                      text-[13px]

                      leading-[1.8]

                      mt-4

                      max-w-[760px]
                    "
                  >
                    {report.description}
                  </p>

                  {/* STATS */}

                  <div className="flex items-center gap-10 mt-6 flex-wrap">
                    <div>
                      <p className="text-[#6D6862] text-[11px] uppercase">
                        Progress
                      </p>

                      <h3 className="text-[#F5F3EF] text-[18px] font-semibold mt-1">
                        {report.progress}%
                      </h3>
                    </div>

                    <div>
                      <p className="text-[#6D6862] text-[11px] uppercase">
                        Tasks
                      </p>

                      <h3 className="text-[#F5F3EF] text-[18px] font-semibold mt-1">
                        {report.totalTasks}
                      </h3>
                    </div>

                    <div>
                      <p className="text-[#6D6862] text-[11px] uppercase">
                        Active People
                      </p>

                      <h3 className="text-[#F5F3EF] text-[18px] font-semibold mt-1">
                        {report.activePeople}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* TIME */}

                <div className="text-[#726C64] text-[12px] whitespace-nowrap">
                  {report.updatedAt}
                </div>
              </div>

              {/* PROGRESS */}

              <div className="mt-6">
                <div
                  className="
                    h-[8px]

                    rounded-full

                    bg-[#2A2A27]

                    overflow-hidden
                  "
                >
                  <div
                    style={{
                      width: `${report.progress}%`,
                      background: healthColor,
                    }}
                    className="h-full rounded-full"
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* RIGHT */}

      <ReportDetailsPanel reportId={selectedReportId} onExport={onExport} />
    </div>
  );
}

export default ReportTable;
