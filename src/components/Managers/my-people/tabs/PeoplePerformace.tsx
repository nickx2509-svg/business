// PeoplePerformance.tsx
"use client";

import React from "react";
import {
  Trophy,
  TrendingUp,
  Target,
  Award,
  Star,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  RadialBarChart,
  RadialBar,
} from "recharts";

const trend = [
  { month: "Jan", score: 82 },
  { month: "Feb", score: 85 },
  { month: "Mar", score: 88 },
  { month: "Apr", score: 91 },
  { month: "May", score: 93 },
  { month: "Jun", score: 95 },
];

const overall = [{ name: "Performance", value: 95, fill: "#73D29F" }];

const metrics = [
  {
    icon: <TrendingUp size={18} className="text-[#8ABEF5]" />,
    label: "Overall Score",
    value: "95%",
  },
  {
    icon: <Target size={18} className="text-[#73D29F]" />,
    label: "Goals Completed",
    value: "18 / 20",
  },
  {
    icon: <Award size={18} className="text-[#E6BE72]" />,
    label: "Quality Rating",
    value: "4.9 / 5",
  },
  {
    icon: <Star size={18} className="text-[#B9B2AA]" />,
    label: "Recognition",
    value: "12 Awards",
  },
];

const achievements = [
  "Completed 96% of assigned work on time.",
  "Maintained excellent code quality during the last quarter.",
  "Mentored two junior engineers successfully.",
  "Received outstanding feedback from project managers.",
];

export default function PeoplePerformance() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-[18px] border border-[#2F2F2C] bg-[#1F1F1D] p-5"
          >
            {m.icon}
            <p className="mt-4 text-[11px] uppercase text-[#69645F]">
              {m.label}
            </p>
            <h3 className="mt-2 font-heading text-[24px] text-[#F5F3EF]">
              {m.value}
            </h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
          <h2 className="font-heading text-[20px] text-[#F5F3EF] mb-5">
            Performance Trend
          </h2>

          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid stroke="#2F2F2C" />
                <XAxis dataKey="month" stroke="#7B766F" />
                <YAxis stroke="#7B766F" />
                <Tooltip
                  contentStyle={{
                    background: "#232320",
                    border: "1px solid #343431",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#6DB2F8"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#6DB2F8" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
          <h2 className="font-heading text-[20px] text-[#F5F3EF] mb-5">
            Overall Performance
          </h2>

          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="65%"
                outerRadius="95%"
                data={overall}
                startAngle={90}
                endAngle={-270}
              >
                <RadialBar dataKey="value" cornerRadius={12} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>

          <div className="text-center -mt-6">
            <div className="font-heading text-[42px] text-[#F5F3EF]">95%</div>
            <div className="text-[#8A847D] text-[13px]">Overall Rating</div>
          </div>
        </div>
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <div className="flex items-center gap-3 mb-5">
          <Trophy size={20} className="text-[#E6BE72]" />
          <h2 className="font-heading text-[20px] text-[#F5F3EF]">
            Key Achievements
          </h2>
        </div>

        <div className="space-y-4">
          {achievements.map((item) => (
            <div
              key={item}
              className="flex items-start gap-3 rounded-[14px] border border-[#343431] bg-[#232320] p-4"
            >
              <CheckCircle2 size={18} className="text-[#73D29F] mt-0.5" />
              <p className="text-[13px] leading-6 text-[#B9B2AA] font-sans">
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
