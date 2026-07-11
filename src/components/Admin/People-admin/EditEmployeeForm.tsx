// components/admin/people-admin/EditEmployeeForm.tsx

"use client";

import React, { useState } from "react";
import { Employee, Option, Status } from "../../../types/entities";
import { SingleSelect, TextInput } from "../../common/FormField";
import MultiSelect from "../../common/MultiSelect";

interface EditEmployeeFormProps {
  formId: string;
  employee: Employee;
  roleOptions: Option[];
  departmentOptions: Option[];
  teamOptions: Option[];
  onSubmit: (updated: Employee) => void;
}

const statusOptions: Option[] = [
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
  { id: "pending", label: "Pending" },
  { id: "archived", label: "Archived" },
];

export default function EditEmployeeForm({
  formId,
  employee,
  roleOptions,
  departmentOptions,
  teamOptions,
  onSubmit,
}: EditEmployeeFormProps) {
  const [name, setName] = useState(employee.name);
  const [email, setEmail] = useState(employee.email);
  const [role, setRole] = useState(employee.role);
  const [jobTitle, setJobTitle] = useState(employee.jobTitle);
  const [departmentId, setDepartmentId] = useState(employee.departmentId);
  const [teamIds, setTeamIds] = useState<string[]>(employee.teamIds);
  const [status, setStatus] = useState<Status>(employee.status);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Name is required.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email.";
    if (!jobTitle.trim()) e.jobTitle = "Job title is required.";
    if (!departmentId) e.departmentId = "Department is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      ...employee,
      name: name.trim(),
      email: email.trim(),
      role,
      jobTitle: jobTitle.trim(),
      departmentId,
      teamIds,
      status,
    });
  }

  return (
    <form id={formId} onSubmit={handleSubmit}>
      <TextInput
        label="Name"
        value={name}
        onChange={setName}
        error={errors.name}
      />
      <TextInput
        label="Email"
        value={email}
        onChange={setEmail}
        type="email"
        error={errors.email}
      />
      <SingleSelect
        label="Role"
        value={role}
        onChange={setRole}
        options={roleOptions}
      />
      <TextInput
        label="Job Title"
        value={jobTitle}
        onChange={setJobTitle}
        error={errors.jobTitle}
      />
      <SingleSelect
        label="Department"
        value={departmentId}
        onChange={setDepartmentId}
        options={departmentOptions}
        error={errors.departmentId}
      />
      <MultiSelect
        label="Teams"
        values={teamIds}
        onChange={setTeamIds}
        options={teamOptions}
      />
      <SingleSelect
        label="Status"
        value={status}
        onChange={(v) => setStatus(v as Status)}
        options={statusOptions}
      />
    </form>
  );
}
