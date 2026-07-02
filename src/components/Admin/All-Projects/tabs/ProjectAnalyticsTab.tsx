"use client";

import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

import { TrendingUp, AlertTriangle, Clock3, CheckCircle2 } from "lucide-react";

type Props = {
  project: any;
};

const progressData = [
  { week: "W1", progress: 12 },
  { week: "W2", progress: 24 },
  { week: "W3", progress: 38 },
  { week: "W4", progress: 52 },
  { week: "W5", progress: 68 },
  { week: "W6", progress: 82 },
];

const taskData = [
  {
    name: "Completed",
    value: 48,
    color: "#7EDBA8",
  },

  {
    name: "In Progress",
    value: 18,
    color: "#AEB8FF",
  },

  {
    name: "Queued",
    value: 12,
    color: "#F0B84A",
  },

  {
    name: "Blocked",
    value: 5,
    color: "#F28B82",
  },
];

const teamData = [
  {
    team: "Engineering",
    score: 92,
  },

  {
    team: "Design",
    score: 81,
  },

  {
    team: "Marketing",
    score: 67,
  },

  {
    team: "Backend",
    score: 58,
  },
];

function ProjectAnalyticsTab({ project }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {/* TOP CARDS */}

      <div className="grid grid-cols-4 gap-4">
        {/* CARD */}

        <div className="rounded-[24px] border border-[#343431] bg-[#1F1F1D] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Execution Score</p>

            <TrendingUp size={16} className="text-[#AEB8FF]" />
          </div>

          <h2 className="text-[#F5F3EF] text-[30px] font-semibold mt-4">82%</h2>
        </div>

        {/* CARD */}

        <div className="rounded-[24px] border border-[#343431] bg-[#1F1F1D] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Completed</p>

            <CheckCircle2 size={16} className="text-[#7EDBA8]" />
          </div>

          <h2 className="text-[#7EDBA8] text-[30px] font-semibold mt-4">48</h2>
        </div>

        {/* CARD */}

        <div className="rounded-[24px] border border-[#343431] bg-[#1F1F1D] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Avg Speed</p>

            <Clock3 size={16} className="text-[#F0B84A]" />
          </div>

          <h2 className="text-[#F0B84A] text-[30px] font-semibold mt-4">
            2.8d
          </h2>
        </div>

        {/* CARD */}

        <div className="rounded-[24px] border border-[#343431] bg-[#1F1F1D] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Blocked</p>

            <AlertTriangle size={16} className="text-[#F28B82]" />
          </div>

          <h2 className="text-[#F28B82] text-[30px] font-semibold mt-4">9%</h2>
        </div>
      </div>

      {/* LINE CHART */}

      <div className="rounded-[30px] border border-[#343431] bg-[#1F1F1D] p-6">
        <div className="mb-5">
          <h2 className="text-[#F5F3EF] text-[20px] font-semibold">
            Progress Growth
          </h2>

          <p className="text-[#7D7871] text-[13px] mt-1">
            Weekly project execution growth.
          </p>
        </div>

        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={progressData}>
              <CartesianGrid stroke="#2A2A27" vertical={false} />

              <XAxis
                dataKey="week"
                stroke="#6E6A64"
                tickLine={false}
                axisLine={false}
              />

              <YAxis stroke="#6E6A64" tickLine={false} axisLine={false} />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="progress"
                stroke="#AEB8FF"
                strokeWidth={3}
                dot={{
                  r: 5,
                  fill: "#AEB8FF",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BOTTOM */}

      <div className="grid grid-cols-2 gap-6">
        {/* PIE */}

        <div className="rounded-[30px] border border-[#343431] bg-[#1F1F1D] p-6">
          <div className="mb-5">
            <h2 className="text-[#F5F3EF] text-[18px] font-semibold">
              Task Distribution
            </h2>

            <p className="text-[#7D7871] text-[13px] mt-1">
              Current task breakdown.
            </p>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={taskData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={4}
                >
                  {taskData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BAR */}

        <div className="rounded-[30px] border border-[#343431] bg-[#1F1F1D] p-6">
          <div className="mb-5">
            <h2 className="text-[#F5F3EF] text-[18px] font-semibold">
              Team Performance
            </h2>

            <p className="text-[#7D7871] text-[13px] mt-1">
              Productivity across teams.
            </p>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamData}>
                <CartesianGrid stroke="#2A2A27" vertical={false} />

                <XAxis
                  dataKey="team"
                  stroke="#6E6A64"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis stroke="#6E6A64" tickLine={false} axisLine={false} />

                <Tooltip />

                <Bar dataKey="score" fill="#AEB8FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectAnalyticsTab;
