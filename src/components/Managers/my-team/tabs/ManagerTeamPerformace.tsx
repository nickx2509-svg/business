"use client";

import React from "react";

import { TrendingUp, Target, CheckCircle2, AlertTriangle } from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

function ManagerTeamPerformace() {
  const performanceTrend = [
    { month: "Jan", completion: 68, productivity: 62 },
    { month: "Feb", completion: 74, productivity: 70 },
    { month: "Mar", completion: 78, productivity: 76 },
    { month: "Apr", completion: 82, productivity: 79 },
    { month: "May", completion: 89, productivity: 85 },
    { month: "Jun", completion: 92, productivity: 88 },
  ];

  const taskDistribution = [
    { name: "Completed", value: 74, color: "#52C48A" },
    { name: "Active", value: 18, color: "#6DB2F8" },
    { name: "Blocked", value: 8, color: "#E86060" },
  ];

  const memberPerformance = [
    { name: "Sarah", tasks: 28 },
    { name: "David", tasks: 22 },
    { name: "Emma", tasks: 31 },
    { name: "Michael", tasks: 17 },
    { name: "Olivia", tasks: 25 },
  ];

  return (
    <div className="space-y-5">
      {/* KPI CARDS */}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <TrendingUp size={18} className="text-[#6DB2F8]" />

          <p className="mt-4 text-[11px] uppercase text-[#66625D]">
            Productivity
          </p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">88%</h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <Target size={18} className="text-[#52C48A]" />

          <p className="mt-4 text-[11px] uppercase text-[#66625D]">
            Completion
          </p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">92%</h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <CheckCircle2 size={18} className="text-[#73D29F]" />

          <p className="mt-4 text-[11px] uppercase text-[#66625D]">
            Tasks Closed
          </p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">74</h3>
        </div>

        <div className="rounded-[18px] border border-[#2A2A27] bg-[#1B1B19] p-5">
          <AlertTriangle size={18} className="text-[#E86060]" />

          <p className="mt-4 text-[11px] uppercase text-[#66625D]">Overdue</p>

          <h3 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">3</h3>
        </div>
      </div>

      {/* PRODUCTIVITY TREND */}

      <div className="rounded-[20px] border border-[#2A2A27] bg-[#1B1B19] p-6">
        <h3 className="text-[#F5F3EF] font-medium mb-6">Productivity Trend</h3>

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={performanceTrend}>
              <CartesianGrid stroke="#2E2E2B" />

              <XAxis
                dataKey="month"
                tick={{ fill: "#77726B", fontSize: 12 }}
                axisLine={false}
              />

              <YAxis
                tick={{ fill: "#77726B", fontSize: 12 }}
                axisLine={false}
              />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="productivity"
                stroke="#6DB2F8"
                fill="#6DB2F820"
                strokeWidth={2}
              />

              <Area
                type="monotone"
                dataKey="completion"
                stroke="#52C48A"
                fill="#52C48A15"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CHARTS */}

      <div className="grid xl:grid-cols-2 gap-5">
        {/* PIE */}

        <div className="rounded-[20px] border border-[#2A2A27] bg-[#1B1B19] p-6">
          <h3 className="text-[#F5F3EF] font-medium mb-6">Task Distribution</h3>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskDistribution}
                  dataKey="value"
                  innerRadius={70}
                  outerRadius={100}
                >
                  {taskDistribution.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BAR */}

        <div className="rounded-[20px] border border-[#2A2A27] bg-[#1B1B19] p-6">
          <h3 className="text-[#F5F3EF] font-medium mb-6">Member Output</h3>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memberPerformance}>
                <CartesianGrid stroke="#2E2E2B" />

                <XAxis
                  dataKey="name"
                  tick={{ fill: "#77726B", fontSize: 12 }}
                />

                <YAxis tick={{ fill: "#77726B", fontSize: 12 }} />

                <Tooltip />

                <Bar dataKey="tasks" fill="#6DB2F8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerTeamPerformace;
