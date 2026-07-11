// components/admin/department/EditDepartmentForm.tsx

"use client";

import React, { useState } from "react";
import { TextInput, TextArea } from "../../common/FormField";
import SearchableSelect from "../../common/SearchableSelect";
import { Option } from "../../../types/entities";

export type Department = {
  _id: string;
  name: string;
  description: string;
  status: string;
  budget: number | null;
  location: string;
  head: { id: string; name: string; email: string } | null;
};

interface HeadOption {
  id: string;
  label: string;
}

interface EditDepartmentFormProps {
  formId: string;
  department: Department;
  headOptions: HeadOption[];
  onSubmit: (payload: {
    name: string;
    description: string;
    headId: string;
    budget: number;
    status: string;
  }) => void;
}

const statusOptions: Option[] = [
  { id: "ACTIVE", label: "Active" },
  { id: "ARCHIVED", label: "Archived" },
];

export default function EditDepartmentForm({
  formId,
  department,
  headOptions,
  onSubmit,
}: EditDepartmentFormProps) {
  const [name, setName] = useState(department.name);
  const [description, setDescription] = useState(department.description);
  const [headId, setHeadId] = useState(department.head?.id ?? "");
  const [budget, setBudget] = useState(String(department.budget ?? ""));
  const [status, setStatus] = useState(department.status);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Department name is required.";
    if (!headId) e.headId = "Department head is required.";
    if (budget && (isNaN(Number(budget)) || Number(budget) < 0))
      e.budget = "Enter a valid budget.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: name.trim(),
      description: description.trim(),
      headId,
      budget: Number(budget) || 0,
      status,
    });
  }

  return (
    <form id={formId} onSubmit={handleSubmit}>
      <TextInput
        label="Department Name"
        value={name}
        onChange={setName}
        error={errors.name}
      />
      <TextArea
        label="Description"
        value={description}
        onChange={setDescription}
        placeholder="No description provided."
      />

      <SearchableSelect
        label="Department Head"
        value={headId}
        onChange={setHeadId}
        options={headOptions}
        error={errors.headId}
        placeholder="Search employees..."
      />

      <TextInput
        label="Budget"
        value={budget}
        onChange={setBudget}
        type="number"
        error={errors.budget}
      />

      <SearchableSelect
        label="Status"
        value={status}
        onChange={setStatus}
        options={statusOptions}
        placeholder="Search status..."
      />
    </form>
  );
}
