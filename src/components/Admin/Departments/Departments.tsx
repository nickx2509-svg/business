// Departments.tsx — top section rebuilt with PageHeader + StatCardRow.
// Rest of the file (DepartmentList, DepartmentDrawer, DepartmentCreate,
// useDepartments) stays exactly as you have it — only the header block
// changes here.
"use client";
import {
  Plus,
  Building2,
  Users2,
  UsersRound,
  ShieldCheck,
  Archive,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import DepartmentFilter from "./DepartmentFilter";
import DepartmentList from "./DepartmentList";
import DepartmentDrawer from "./DepartmentDrawer";
import DepartmentCreate from "./DepartmentCreate";
import { useDepartments } from "../../../hook/admin/department/useDepartments";
import PageHeader from "./PageHeader";
import { StatCardRow } from "./StatCard";

function Departments() {
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [status, setStatus] = useState("All Status");
  const [head, setHead] = useState("All Heads");
  const [sort, setSort] = useState("Recently Created");
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);

  const { departments, loading, error, fetchDepartments } = useDepartments();

  return (
    <div className="p-3">
      <PageHeader
        eyebrow="Departments"
        eyebrowDot="#9EC4F2"
        title="Departments workspace"
        subtitle="Create, organize and manage company departments. Departments help organize employees, teams, reporting structure and business operations across the organization."
        insight="Engineering utilization is up 6% this month — QA Engineering's health score dropped, consider redistributing backlog before it becomes a bottleneck."
        action={
          <button
            onClick={() => setCreateOpen(true)}
            className="h-[42px] px-5 rounded-[14px] bg-[rgba(158,196,242,0.10)] border border-[rgba(158,196,242,0.22)] text-[#9EC4F2] text-[13px] font-medium flex items-center gap-2 hover:bg-[rgba(158,196,242,0.14)] hover:border-[rgba(158,196,242,0.30)] transition-all"
          >
            <Plus size={15} />
            New Department
          </button>
        }
      />

      <StatCardRow
        stats={[
          {
            icon: <Building2 size={15} />,
            value: 8,
            label: "Departments",
            delta: "+1 this quarter",
            trend: "positive",
            color: "#9EC4F2",
          },
          {
            icon: <Users2 size={15} />,
            value: 126,
            label: "Employees",
            delta: "+9 this month",
            trend: "positive",
            color: "#6FA383",
          },
          {
            icon: <UsersRound size={15} />,
            value: 21,
            label: "Teams",
            delta: "+2 this month",
            trend: "positive",
            color: "#D3A566",
          },
          {
            icon: <ShieldCheck size={15} />,
            value: 18,
            label: "Managers",
            delta: "No change",
            trend: "neutral",
            color: "#CE7253",
          },
          {
            icon: <Archive size={15} />,
            value: 2,
            label: "Archived",
            trend: "neutral",
            color: "#8A8780",
          },
        ]}
      />

      <div className="mt-7">
        <DepartmentFilter
          search={search}
          setSearch={setSearch}
          status={status}
          setStatus={setStatus}
          head={head}
          setHead={setHead}
          sort={sort}
          setSort={setSort}
        />
      </div>

      <div className="mt-7">
        <DepartmentList onView={setSelectedDepartment} />
        <DepartmentDrawer
          open={!!selectedDepartment}
          onClose={() => setSelectedDepartment(null)}
          department={selectedDepartment}
        />
        <DepartmentCreate
          open={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      </div>
    </div>
  );
}

export default Departments;
