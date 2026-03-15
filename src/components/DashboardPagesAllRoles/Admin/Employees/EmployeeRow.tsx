"use client";

import { EmployeeData } from "@/hook/useEmployees";
import axios from "axios";
import { useState } from "react";

const ROLE_CONFIG: Record<string, { color: string; bg: string }> = {
  ADMIN: { color: "#8b7cf6", bg: "#1e1640" },
  MANAGER: { color: "#e8a020", bg: "#2a1f08" },
  EMPLOYEE: { color: "#555", bg: "#242424" },
};

type Props = {
  employee: EmployeeData;
  refetch: () => void;
  colClass: string;
};

export default function EmployeeRow({ employee, refetch, colClass }: Props) {
  const [loading, setLoading] = useState(false);

  const initials = (employee.name ?? "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const roleCfg = ROLE_CONFIG[employee.role] ?? ROLE_CONFIG.EMPLOYEE;

  return (
    <div
      className={`grid ${colClass} gap-3 px-4 py-3 rounded-xl items-center transition-colors duration-150`}
      style={{ background: "#242424" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#272727")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#242424")}
    >
      {/* avatar + name + email */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
          style={{ background: "#1e1640", color: "#8b7cf6" }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-[13px] text-foreground truncate">
            {employee.name}
          </p>
          <p className="text-[11px] text-muted truncate">{employee.email}</p>
        </div>
      </div>

      {/* team */}
      <p className="text-[12px] text-muted truncate">
        {employee.teamName ?? "—"}
      </p>

      {/* role badge */}
      <span
        className="text-[9px] px-2 py-1 rounded-full font-medium w-fit"
        style={{ background: roleCfg.bg, color: roleCfg.color }}
      >
        {employee.role}
      </span>

      {/* active status */}
      <div className="flex items-center gap-2">
        <div
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ background: employee.isActive ? "#3aaa6e" : "#333" }}
        />
        <span
          className="text-[11px]"
          style={{ color: employee.isActive ? "#3aaa6e" : "#555" }}
        >
          {employee.isActive ? "Active" : "Idle"}
        </span>
      </div>

      {/* active tasks */}
      <span
        className="text-[11px] px-2 py-1 rounded-full w-fit"
        style={{
          background: employee.activeTasks > 0 ? "#1e1640" : "#1e1e1e",
          color: employee.activeTasks > 0 ? "#8b7cf6" : "#444",
        }}
      >
        {employee.activeTasks}
      </span>
    </div>
  );
}
