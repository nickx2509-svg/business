// PeopleAnalytics.tsx
"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
} from "recharts";

const weekly = [
  { day: "Mon", productivity: 82, focus: 5.2 },
  { day: "Tue", productivity: 88, focus: 6.1 },
  { day: "Wed", productivity: 91, focus: 6.5 },
  { day: "Thu", productivity: 86, focus: 5.8 },
  { day: "Fri", productivity: 95, focus: 7.2 },
];

const radar = [
  { metric: "Quality", value: 96 },
  { metric: "Speed", value: 88 },
  { metric: "Ownership", value: 91 },
  { metric: "Focus", value: 93 },
  { metric: "Teamwork", value: 89 },
];

const cards = [
  ["Productivity", "94%"],
  ["Quality", "98%"],
  ["Focus Time", "31.8h"],
  ["On-Time", "96%"],
];

export default function PeopleAnalytics() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(([l, v]) => (
          <div
            key={l}
            className="rounded-[18px] border border-[#2F2F2C] bg-[#1F1F1D] p-5"
          >
            <p className="text-[11px] uppercase text-[#68645F]">{l}</p>
            <h3 className="mt-2 font-heading text-[26px] text-[#F5F3EF]">
              {v}
            </h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
          <h2 className="font-heading text-[20px] text-[#F5F3EF] mb-5">
            Weekly Productivity
          </h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly}>
                <CartesianGrid stroke="#2F2F2C" vertical={false} />
                <XAxis dataKey="day" stroke="#7A756E" />
                <YAxis stroke="#7A756E" />
                <Tooltip
                  contentStyle={{
                    background: "#232320",
                    border: "1px solid #343431",
                    color: "#F5F3EF",
                  }}
                />
                <Bar
                  dataKey="productivity"
                  radius={[6, 6, 0, 0]}
                  fill="#6DB2F8"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
          <h2 className="font-heading text-[20px] text-[#F5F3EF] mb-5">
            Focus Hours
          </h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly}>
                <CartesianGrid stroke="#2F2F2C" />
                <XAxis dataKey="day" stroke="#7A756E" />
                <YAxis stroke="#7A756E" />
                <Tooltip
                  contentStyle={{
                    background: "#232320",
                    border: "1px solid #343431",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="focus"
                  stroke="#73D29F"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#73D29F" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <h2 className="font-heading text-[20px] text-[#F5F3EF] mb-5">
          Performance Profile
        </h2>
        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radar}>
              <PolarGrid stroke="#343431" />
              <PolarAngleAxis
                dataKey="metric"
                tick={{ fill: "#A9A39C", fontSize: 12 }}
              />
              <Radar
                dataKey="value"
                stroke="#E6BE72"
                fill="#E6BE72"
                fillOpacity={0.25}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
