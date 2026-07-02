"use client";

import { useMemo, useState } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  XAxis,
} from "recharts";

import { ChevronDown } from "lucide-react";

type Props = {
  analytics: any;
};

function AnalyticsTab({ analytics }: Props) {
  const [metric, setMetric] = useState("Focus Hours");

  const [range, setRange] = useState("7 Days");

  // REAL BACKEND GRAPH DATA

  const chartData = useMemo(() => {
    switch (metric) {
      case "Tasks Completed":
        return analytics?.weeklyTaskData || [];

      case "Productivity":
        return analytics?.weeklyProductivityData || [];

      default:
        return analytics?.weeklyFocusData || [];
    }
  }, [metric, analytics]);

  // CURRENT BIG VALUE

  const currentValue = useMemo(() => {
    if (metric === "Productivity") {
      return `${analytics?.productivityScore || 0}%`;
    }

    if (metric === "Tasks Completed") {
      return analytics?.completedTasks || 0;
    }

    return `${analytics?.todayFocusHours || 0}h`;
  }, [metric, analytics]);

  return (
    <div className="flex flex-col gap-6">
      {/* MAIN CARD */}

      <div
        className="
          rounded-[30px]
          border border-[#343431]
          bg-[#1F1F1D]
          overflow-hidden
        "
      >
        {/* HEADER */}

        <div
          className="
            h-[90px]
            border-b border-[#2B2B28]
            px-7

            flex items-center justify-between
          "
        >
          {/* LEFT */}

          <div>
            <h2
              className="
                text-[22px]
                font-semibold
                text-[#F5F3EF]
              "
            >
              Analytics Intelligence
            </h2>

            <p className="text-[#7D7871] text-[13px] mt-2">
              Operational performance and execution analytics
            </p>
          </div>

          {/* RIGHT */}

          <div className="flex items-center gap-3">
            {/* METRIC */}

            <div className="relative">
              <select
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                className="
                  appearance-none

                  h-[42px]
                  px-4
                  pr-10

                  rounded-[14px]

                  border border-[#343431]

                  bg-[#262624]

                  text-[#D7D2CB]
                  text-[13px]

                  outline-none

                  focus:border-[#5B93A3]

                  transition-all
                "
              >
                <option>Focus Hours</option>

                <option>Tasks Completed</option>

                <option>Productivity</option>
              </select>

              <ChevronDown
                size={14}
                className="
                  absolute
                  right-3
                  top-1/2
                  -translate-y-1/2
                  text-[#7D7871]
                "
              />
            </div>

            {/* RANGE */}

            <div className="relative">
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="
                  appearance-none

                  h-[42px]
                  px-4
                  pr-10

                  rounded-[14px]

                  border border-[#343431]

                  bg-[#262624]

                  text-[#D7D2CB]
                  text-[13px]

                  outline-none

                  focus:border-[#5B93A3]

                  transition-all
                "
              >
                <option>7 Days</option>

                <option>30 Days</option>

                <option>90 Days</option>
              </select>

              <ChevronDown
                size={14}
                className="
                  absolute
                  right-3
                  top-1/2
                  -translate-y-1/2
                  text-[#7D7871]
                "
              />
            </div>
          </div>
        </div>

        {/* CONTENT */}

        <div className="p-7">
          {/* TOP */}

          <div className="flex items-end justify-between mb-8">
            {/* BIG VALUE */}

            <div>
              <p className="text-[#7D7871] text-[13px]">Current Metric</p>

              <h2
                className="
                  text-[48px]
                  font-semibold
                  text-[#F5F3EF]

                  tracking-[-0.04em]

                  mt-2
                "
              >
                {currentValue}
              </h2>
            </div>

            {/* MINI STATS */}

            <div className="flex items-center gap-10">
              {/* EFFICIENCY */}

              <div>
                <p className="text-[#6F6A63] text-[11px] uppercase">
                  Efficiency
                </p>

                <h3 className="text-[#A7D0DC] text-[20px] font-semibold mt-2">
                  {analytics?.efficiency || "92%"}
                </h3>
              </div>

              {/* CONSISTENCY */}

              <div>
                <p className="text-[#6F6A63] text-[11px] uppercase">
                  Consistency
                </p>

                <h3 className="text-[#A7D0DC] text-[20px] font-semibold mt-2">
                  {analytics?.consistency || "Stable"}
                </h3>
              </div>
            </div>
          </div>

          {/* GRAPH */}

          <div
            className="
              h-[420px]

              rounded-[24px]

              border border-[#2C2C29]

              bg-[#232320]

              p-5
            "
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                {/* GRADIENT */}

                <defs>
                  <linearGradient
                    id="analyticsBlue"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#5B93A3" stopOpacity={0.45} />

                    <stop offset="100%" stopColor="#5B93A3" stopOpacity={0} />
                  </linearGradient>
                </defs>

                {/* GRID */}

                <CartesianGrid stroke="#2B2B28" vertical={false} />

                {/* X AXIS */}

                <XAxis
                  dataKey="label"
                  stroke="#6F6A63"
                  tickLine={false}
                  axisLine={false}
                />

                {/* TOOLTIP */}

                <Tooltip
                  contentStyle={{
                    background: "#262624",
                    border: "1px solid #343431",
                    borderRadius: "14px",
                    color: "#F5F3EF",
                  }}
                />

                {/* AREA */}

                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#5B93A3"
                  strokeWidth={3}
                  fill="url(#analyticsBlue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsTab;
