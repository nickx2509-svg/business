"use client";

import {
  Activity,
  Clock3,
  CalendarClock,
  ArrowRight,
  Play,
  Pause,
  Upload,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";

function TaskActivityTab() {
  const stats = {
    totalEvents: 42,
    focusSessions: 12,
    proofUploads: 5,
    managerReviews: 7,
  };

  const activity = [
    {
      _id: "1",
      type: "TASK_CREATED",
      message: "Task created by Admin",
      createdAt: new Date(),
      color: "#6DB2F8",
      icon: <Activity size={18} />,
      userId: { name: "Nick" },
    },
    {
      _id: "2",
      type: "TASK_STARTED",
      message: "Work session started",
      createdAt: new Date(),
      color: "#9B80E8",
      icon: <Play size={18} />,
      userId: { name: "Nick" },
    },
    {
      _id: "3",
      type: "PROOF_SUBMITTED",
      message: "Proof submitted for review",
      createdAt: new Date(),
      color: "#E8884A",
      icon: <Upload size={18} />,
      userId: { name: "Employee" },
    },
    {
      _id: "4",
      type: "TASK_VERIFIED",
      message: "Task verified successfully",
      createdAt: new Date(),
      color: "#52C48A",
      icon: <CheckCircle2 size={18} />,
      userId: { name: "Manager" },
    },
  ];

  return (
    <div className="space-y-6">
      {/* HERO */}

      <div
        className="
          rounded-[30px]

          border border-[#343431]

          bg-[#232320]

          p-7
        "
      >
        {/* TOP */}

        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-[7px] h-[7px] rounded-full bg-[#6DB2F8]" />

              <span
                className="
                  text-[11px]
                  uppercase
                  tracking-[0.10em]
                  font-semibold
                  text-[#6DB2F8]
                "
              >
                Live Timeline
              </span>
            </div>

            <h2
              className="
                text-[30px]
                font-semibold
                text-[#F5F3EF]

                tracking-[-0.03em]
              "
            >
              Activity Stream
            </h2>

            <p
              className="
                text-[14px]
                text-[#7D7871]

                mt-3

                max-w-[700px]

                leading-relaxed
              "
            >
              Track every workflow event, proof submission, focus session,
              manager feedback and operational movement happening across this
              task.
            </p>
          </div>

          {/* LIVE */}

          <div
            className="
              h-[42px]

              px-4

              rounded-[14px]

              bg-[rgba(82,196,138,0.10)]

              border border-[rgba(82,196,138,0.18)]

              flex items-center gap-2
            "
          >
            <div className="w-[7px] h-[7px] rounded-full bg-[#52C48A] animate-pulse" />

            <span className="text-[12px] font-medium text-[#7EDBA8]">
              Live Activity
            </span>
          </div>
        </div>

        {/* STATS */}

        <div className="grid grid-cols-4 gap-4 mt-7">
          <div
            className="
              rounded-[22px]

              border border-[#343431]

              bg-[#262624]

              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Total Events
            </p>

            <h3 className="text-[30px] font-semibold text-[#F5F3EF] mt-2">
              {stats?.totalEvents || 0}
            </h3>
          </div>

          <div
            className="
              rounded-[22px]

              border border-[#343431]

              bg-[#262624]

              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Focus Sessions
            </p>

            <h3 className="text-[30px] font-semibold text-[#C4B0FF] mt-2">
              {stats?.focusSessions || 0}
            </h3>
          </div>

          <div
            className="
              rounded-[22px]

              border border-[#343431]

              bg-[#262624]

              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Proof Uploads
            </p>

            <h3 className="text-[30px] font-semibold text-[#E8884A] mt-2">
              {stats?.proofUploads || 0}
            </h3>
          </div>

          <div
            className="
              rounded-[22px]

              border border-[#343431]

              bg-[#262624]

              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Manager Reviews
            </p>

            <h3 className="text-[30px] font-semibold text-[#52C48A] mt-2">
              {stats?.managerReviews || 0}
            </h3>
          </div>
        </div>
      </div>

      {/* TODAY SUMMARY */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#232320]

          p-6
        "
      >
        <div className="flex items-center gap-3 mb-5">
          <div
            className="
              w-[44px]
              h-[44px]

              rounded-[16px]

              bg-[rgba(155,128,232,0.12)]

              border border-[rgba(155,128,232,0.18)]

              flex items-center justify-center
            "
          >
            <CalendarClock size={18} className="text-[#C4B0FF]" />
          </div>

          <div>
            <h3 className="text-[19px] font-semibold text-[#F5F3EF]">
              Today Summary
            </h3>

            <p className="text-[13px] text-[#7D7871] mt-1">
              Real-time operational overview
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div
            className="
              rounded-[20px]

              border border-[#343431]

              bg-[#262624]

              p-5
            "
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#7D7871]">Focus Duration</span>

              <Clock3 size={14} className="text-[#6DB2F8]" />
            </div>

            <h3 className="text-[26px] font-semibold text-[#F5F3EF] mt-3">
              5h 42m
            </h3>

            <p className="text-[12px] text-[#52C48A] mt-2">
              +18% from yesterday
            </p>
          </div>

          <div
            className="
              rounded-[20px]

              border border-[#343431]

              bg-[#262624]

              p-5
            "
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#7D7871]">
                Workflow Actions
              </span>

              <Activity size={14} className="text-[#E8884A]" />
            </div>

            <h3 className="text-[26px] font-semibold text-[#F5F3EF] mt-3">
              28
            </h3>

            <p className="text-[12px] text-[#E8884A] mt-2">
              High operational activity
            </p>
          </div>

          <div
            className="
              rounded-[20px]

              border border-[#343431]

              bg-[#262624]

              p-5
            "
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-[#7D7871]">Current State</span>

              <ArrowRight size={14} className="text-[#52C48A]" />
            </div>

            <h3 className="text-[26px] font-semibold text-[#52C48A] mt-3">
              In Focus
            </h3>

            <p className="text-[12px] text-[#7D7871] mt-2">
              Working on Dashboard UX
            </p>
          </div>
        </div>
      </div>

      {/* ACTIVITY TIMELINE */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#232320]

          p-6
        "
      >
        <div className="mb-6">
          <h3 className="text-[20px] font-semibold text-[#F5F3EF]">
            Workflow Timeline
          </h3>

          <p className="text-[13px] text-[#7D7871] mt-1">
            Full operational history of this workflow
          </p>
        </div>

        <div className="relative">
          {/* LINE */}

          <div
            className="
              absolute

              left-[21px]
              top-0
              bottom-0

              w-[1px]

              bg-[#343431]
            "
          />

          <div className="flex flex-col gap-5">
            {activity.map((item) => (
              <div
                key={item._id}
                className="
                  relative

                  flex gap-5
                "
              >
                {/* ICON */}

                <div
                  style={{
                    background: `${item.color}18`,
                    borderColor: `${item.color}35`,
                    color: item.color,
                  }}
                  className="
                    relative
                    z-10

                    w-[44px]
                    h-[44px]

                    rounded-[16px]

                    border

                    flex items-center justify-center

                    flex-shrink-0
                  "
                >
                  {item.icon}
                </div>

                {/* CONTENT */}

                <div
                  className="
                    flex-1

                    rounded-[22px]

                    border border-[#343431]

                    bg-[#262624]

                    p-5

                    hover:bg-[#2C2C29]

                    transition-all duration-200
                  "
                >
                  <div className="flex items-start justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-[15px] text-[#F5F3EF] font-medium">
                          By {item?.userId?.name || "Unknow"}
                        </h4>

                        <div
                          style={{
                            background: `${item.color}14`,
                            borderColor: `${item.color}24`,
                            color: item.color,
                          }}
                          className="
                            h-[24px]
                            px-2.5

                            rounded-full
                            border

                            flex items-center
                          "
                        >
                          <span className="text-[10px] font-medium">
                            {item.type.replaceAll("_", " ")}
                          </span>
                        </div>
                      </div>

                      <p
                        className="
                          text-[13px]
                          text-[#9B948C]

                          mt-2

                          leading-relaxed
                        "
                      >
                        {item.message || "No Message"}
                      </p>
                    </div>

                    <span className="text-[12px] text-[#6F6A63] whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskActivityTab;
