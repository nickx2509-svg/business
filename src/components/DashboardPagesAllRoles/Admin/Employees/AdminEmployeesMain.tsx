"use client";

import { useState } from "react";
import { useEmployees } from "@/hook/useEmployees";
import EmployeesHeader from "./EmployeesHeader";
import EmployeeTable from "./EmployeeTable";
import EmployeeTableSkeleton from "../../Layout/skeletons/EmployeeTableSkeleton";

type Props = { name: string };

export default function AdminEmployeesMain({ name }: Props) {
  const { employees, loading, error, refetch } = useEmployees();
  const [search, setSearch] = useState("");

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <EmployeesHeader name={name} totalCount={employees.length} />

      {/* search */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email..."
        className="w-full mb-5 px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none transition-colors"
        style={{
          background: "#242424",
          border: "1px solid #2e2e2e",
        }}
      />

      {loading && <EmployeeTableSkeleton />}

      {error && (
        <div className="flex items-center justify-center h-40">
          <p className="text-[13px]" style={{ color: "#c0504f" }}>
            {error}
          </p>
        </div>
      )}

      {!loading && !error && (
        <EmployeeTable employees={filtered} refetch={refetch} />
      )}
    </div>
  );
}
