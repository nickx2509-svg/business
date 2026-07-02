"use client";

import React from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

function TeamAnalyticalTab() {
  // PRODUCTIVITY TREND

  const productivityData = [
    { week: "W1", productivity: 68 },
    { week: "W2", productivity: 74 },
    { week: "W3", productivity: 79 },
    { week: "W4", productivity: 84 },
    { week: "W5", productivity: 88 },
    { week: "W6", productivity: 91 },
  ];

  // TASK STATUS

  const taskData = [
    { name: "Completed", value: 42 },
    { name: "In Focus", value: 18 },
    { name: "Review", value: 10 },
    { name: "Blocked", value: 4 },
  ];

  // MEMBER PERFORMANCE

  const memberData = [
    { name: "Rahul", tasks: 28 },
    { name: "Aman", tasks: 22 },
    { name: "Riya", tasks: 19 },
    { name: "Ankit", tasks: 15 },
    { name: "Soham", tasks: 12 },
  ];

  // WORKLOAD

  const workloadData = [
    { day: "Mon", workload: 12 },
    { day: "Tue", workload: 18 },
    { day: "Wed", workload: 15 },
    { day: "Thu", workload: 24 },
    { day: "Fri", workload: 20 },
    { day: "Sat", workload: 10 },
  ];

  const COLORS = ["#B87B6A", "#D6B48A", "#8C8C84", "#5E5E58"];

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER */}

      <div>
        <h2
          className="
            text-[22px]
            font-semibold
            text-[#F5F3EF]
          "
        >
          Team Analytics
        </h2>

        <p className="text-[#7D7871] text-[13px] mt-2">
          Performance insights and operational analytics.
        </p>
      </div>

      {/* STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* PRODUCTIVITY */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#7D7871] text-[12px]">Productivity</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">91%</h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Overall execution quality
          </p>
        </div>

        {/* TASKS */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#7D7871] text-[12px]">Active Tasks</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">34</h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Running operational tasks
          </p>
        </div>

        {/* MEMBERS */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#7D7871] text-[12px]">Team Members</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">12</h3>

          <p className="text-[#8A847D] text-[12px] mt-2">Active contributors</p>
        </div>

        {/* BLOCKED */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#7D7871] text-[12px]">Blocked Tasks</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">4</h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Waiting for resolution
          </p>
        </div>
      </div>

      {/* PRODUCTIVITY CHART */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <div className="mb-6">
          <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
            Productivity Trend
          </h3>

          <p className="text-[#7D7871] text-[13px] mt-2">
            Weekly performance movement.
          </p>
        </div>

        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={productivityData}>
              <CartesianGrid stroke="#2C2C29" vertical={false} />

              <XAxis
                dataKey="week"
                stroke="#6F6A63"
                tickLine={false}
                axisLine={false}
              />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="productivity"
                stroke="#B87B6A"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TWO GRID */}

      <div className="grid grid-cols-2 gap-6">
        {/* TASK STATUS */}

        <div
          className="
            rounded-[28px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-6
          "
        >
          <div className="mb-6">
            <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
              Task Status
            </h3>

            <p className="text-[#7D7871] text-[13px] mt-2">
              Workflow distribution overview.
            </p>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={90}
                >
                  {taskData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MEMBER PERFORMANCE */}

        <div
          className="
            rounded-[28px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-6
          "
        >
          <div className="mb-6">
            <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
              Member Output
            </h3>

            <p className="text-[#7D7871] text-[13px] mt-2">
              Completed work by members.
            </p>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memberData}>
                <CartesianGrid stroke="#2C2C29" vertical={false} />

                <XAxis
                  dataKey="name"
                  stroke="#6F6A63"
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip />

                <Bar dataKey="tasks" fill="#B87B6A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* WORKLOAD CHART */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <div className="mb-6">
          <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
            Weekly Workload
          </h3>

          <p className="text-[#7D7871] text-[13px] mt-2">
            Team workload intensity over time.
          </p>
        </div>

        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={workloadData}>
              <CartesianGrid stroke="#2C2C29" vertical={false} />

              <XAxis
                dataKey="day"
                stroke="#6F6A63"
                tickLine={false}
                axisLine={false}
              />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="workload"
                stroke="#B87B6A"
                fill="#B87B6A"
                fillOpacity={0.2}
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default TeamAnalyticalTab;
