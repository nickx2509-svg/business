"use client";
import { Plus } from "lucide-react";
import React, { useState, useEffect } from "react";
import DepartmentFilter from "./DepartmentFilter";

import DepartmentList from "./DepartmentList";
import DepartmentDrawer from "./DepartmentDrawer";
import DepartmentCreate from "./DepartmentCreate";
import { useDepartments } from "../../../hook/admin/department/useDepartments";

function Departments() {
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [status, setStatus] = useState("All Status");

  const [head, setHead] = useState("All Heads");

  const [sort, setSort] = useState("Recently Created");

  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);

  const { departments, loading, error, fetchDepartments } = useDepartments();
  useEffect(() => {
    console.log("========== ALL DEPARTMENTS ==========");
    console.log(departments);
  }, [departments]);

  useEffect(() => {
    console.log("Selected Department");
    console.log(selectedDepartment);
  }, [selectedDepartment]);
  if (loading) {
    return <div className="text-[#8B867F]">Loading departments...</div>;
  }

  if (error) {
    return <div className="text-red-400">{error}</div>;
  }
  return (
    <div className="p-3">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#504E4A]">
              Departments
            </span>
          </div>

          <h1 className="font-heading text-[28px] font-semibold text-[#F5F3EF] tracking-[-0.025em] leading-tight">
            Departments workspace
          </h1>

          <p className="text-[13px] text-[#504E4A] mt-2 font-sans">
            Create, organize and manage company departments. Departments help
            organize employees, teams, reporting structure and business
            operations across the organization.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="
h-[42px]
px-5

rounded-[14px]

bg-[rgba(109,178,248,0.10)]
border border-[rgba(109,178,248,0.18)]

text-[#8ABEF5]

text-[13px]
font-medium

flex items-center gap-2

hover:bg-[rgba(109,178,248,0.14)]
hover:border-[rgba(109,178,248,0.26)]

transition-all
"
        >
          <Plus size={15} />
          New Department
        </button>
      </div>
      <div
        className="
    mt-6
    rounded-[18px]
    border border-[#2E2E2B]
    bg-[#232320]
    px-5
    py-4

    flex
    items-center
    gap-8
    flex-wrap
  "
      >
        {/* DEPARTMENTS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#C8A977]" />

          <span className="text-[13px] text-[#77726B]">
            Departments
            <span className="ml-2 text-[#F5F3EF] font-semibold">8</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* EMPLOYEES */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#73D29F]" />

          <span className="text-[13px] text-[#77726B]">
            Employees
            <span className="ml-2 text-[#F5F3EF] font-semibold">126</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* TEAMS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#8ABEF5]" />

          <span className="text-[13px] text-[#77726B]">
            Teams
            <span className="ml-2 text-[#F5F3EF] font-semibold">21</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* MANAGERS */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#B996FF]" />

          <span className="text-[13px] text-[#77726B]">
            Managers
            <span className="ml-2 text-[#F5F3EF] font-semibold">18</span>
          </span>
        </div>

        <div className="w-[1px] h-[18px] bg-[#343431]" />

        {/* ARCHIVED */}

        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-[#F0B85A]" />

          <span className="text-[13px] text-[#77726B]">
            Archived
            <span className="ml-2 text-[#F5F3EF] font-semibold">2</span>
          </span>
        </div>
      </div>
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
        <DepartmentList onView={setSelectedDepartment} />{" "}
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
