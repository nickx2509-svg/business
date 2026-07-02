"use client";

import { useReportDetails } from "../../../hook/reports/useReportDetails";

type Props = {
  reportId: string | null;

  onExport: () => void;
};

function ReportDetailsPanel({ reportId, onExport }: Props) {
  // FETCH DETAILS

  const {
    report,

    loading,

    error,
  } = useReportDetails(reportId || undefined);

  // EMPTY

  if (!reportId) {
    return (
      <div
        className="
          sticky top-6

          w-[440px]
          h-[720px]

          rounded-[32px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          flex items-center justify-center
        "
      >
        <p className="text-[#746E66] text-[14px]">Select a report</p>
      </div>
    );
  }

  // LOADING

  if (loading) {
    return (
      <div
        className="
          sticky top-6

          w-[440px]
          h-[720px]

          rounded-[32px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          flex items-center justify-center
        "
      >
        <p className="text-[#7D7871] text-[14px]">Loading details...</p>
      </div>
    );
  }

  // ERROR

  if (error || !report) {
    return (
      <div
        className="
          sticky top-6

          w-[440px]
          h-[720px]

          rounded-[32px]

          border border-[#3A2A2A]

          bg-[#1B1B19]

          flex items-center justify-center
        "
      >
        <p className="text-[#F28B82] text-[14px]">
          {error || "Failed to load"}
        </p>
      </div>
    );
  }

  // HEALTH COLOR

  const healthColor =
    report.health === "Healthy"
      ? "#7EDBA8"
      : report.health === "At Risk"
        ? "#F0B84A"
        : "#F28B82";

  return (
    <div
      className="
        sticky top-6

        w-[440px]

        rounded-[32px]

        border border-[#2A2A27]

        bg-[#1B1B19]

        overflow-hidden
      "
    >
      {/* HEADER */}

      <div className="p-7 border-b border-[#2A2A27]">
        <div className="flex items-center gap-3 flex-wrap">
          <h2
            className="
              text-[#F5F3EF]
              text-[28px]
              font-semibold
            "
          >
            {report.title}
          </h2>

          <div
            style={{
              background: `${healthColor}12`,
              borderColor: `${healthColor}22`,
            }}
            className="
              h-[30px]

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
              className="text-[11px] font-medium"
            >
              {report.health}
            </span>
          </div>
        </div>

        <p
          className="
            text-[#847E76]
            text-[14px]

            leading-[1.8]

            mt-5
          "
        >
          {report.description}
        </p>
      </div>

      {/* BODY */}

      <div className="p-7 flex flex-col gap-7">
        {/* GRID */}

        <div className="grid grid-cols-2 gap-4">
          <Card label="Progress" value={`${report.progress}%`} />

          <Card label="Completed" value={report.completed} />

          <Card label="Blocked" value={report.blocked} />

          <Card label="Overdue" value={report.overdue} />
        </div>

        {/* EXPORT */}

        <button
          onClick={onExport}
          className="
            h-[52px]

            rounded-[18px]

            bg-[#313944]

            border border-[#465062]

            text-[#DCE6FF]
            text-[14px]
            font-medium

            hover:bg-[#394350]

            transition-all
          "
        >
          Export Report
        </button>
      </div>
    </div>
  );
}

function Card({
  label,
  value,
}: {
  label: string;

  value: string | number;
}) {
  return (
    <div
      className="
        rounded-[20px]

        border border-[#2D2D2A]

        bg-[#20201D]

        p-5
      "
    >
      <p className="text-[#716C65] text-[12px]">{label}</p>

      <h3
        className="
          text-[#F5F3EF]
          text-[24px]
          font-semibold

          mt-3
        "
      >
        {value}
      </h3>
    </div>
  );
}

export default ReportDetailsPanel;
