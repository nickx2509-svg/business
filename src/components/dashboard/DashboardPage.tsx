"use client";

import { useCompany } from "@/hook/useCompany";
import { useMe } from "@/hook/useMe";
import { useMembership } from "@/hook/useMembership";

export default function DashboardHome() {
  const { me } = useMe();
  const { company } = useCompany();
  const { member } = useMembership();

  return (
    <div className="space-y-10">
      {/* ===== HEADER ===== */}
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold">{company?.name}</h1>

        <p className="text-2xl text-[var(--text-secondary)]">
          👋 Welcome back, {me?.name}
        </p>

        <p className="text-sm text-[var(--text-secondary)]">
          Here’s what’s happening in your company today.
        </p>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div className="grid grid-cols-4 gap-6">
        {["Tasks", "Projects", "Team", "Progress"].map((item) => (
          <div
            key={item}
            className="rounded-xl bg-[var(--background-secondary)] border border-[var(--border-subtle)] p-6"
          >
            <p className="text-sm text-[var(--text-secondary)]">{item}</p>
            <p className="text-3xl font-semibold mt-2">—</p>
          </div>
        ))}
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="grid grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="col-span-2 rounded-xl bg-[var(--background-secondary)] border border-[var(--border-subtle)] p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>

          <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
            <li>• Rahul completed “Website Audit”</li>
            <li>• New project “Mobile App” created</li>
            <li>• Ananya joined the team</li>
          </ul>
        </div>

        {/* Company Health */}
        <div className="rounded-xl bg-[var(--background-secondary)] border border-[var(--border-subtle)] p-6">
          <h2 className="text-lg font-semibold mb-4">Company Health</h2>

          <p className="text-sm text-green-400 mb-3">✔ On track this week</p>

          <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
            <div className="h-full w-[72%] bg-white rounded-full" />
          </div>

          <p className="text-xs text-[var(--text-secondary)]  mt-2">
            72% overall progress
          </p>
        </div>
      </div>
    </div>
  );
}
