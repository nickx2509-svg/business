"use client";

import { EmployeeData } from "@/hook/useEmployees";
import EmployeeRow from "./EmployeeRow";

type Props = {
  employees: EmployeeData[];
  refetch: () => void;
};

const COL = "grid-cols-[1fr_160px_90px_110px_80px]";

export default function EmployeeTable({ employees, refetch }: Props) {
  if (employees.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-36 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No employees found
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {/* head */}
      <div
        className={`grid ${COL} gap-3 px-4 pb-2 text-[10px] uppercase tracking-widest`}
        style={{ color: "#3a3a3a" }}
      >
        <span>Member</span>
        <span>Team</span>
        <span>Role</span>
        <span>Status</span>
        <span>Tasks</span>
      </div>

      {employees.map((emp) => (
        <EmployeeRow
          key={emp._id}
          employee={emp}
          refetch={refetch}
          colClass={COL}
        />
      ))}
    </div>
  );
}
