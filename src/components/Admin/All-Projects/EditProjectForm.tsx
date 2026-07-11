// components/admin/project/EditProjectForm.tsx

"use client";

import React, { useState } from "react";
import { Option } from "../../../types/entities";
import { TextArea, TextInput } from "../../common/FormField";
import SearchableSelect from "../../common/SearchableSelect";

interface EditProjectFormProps {
  formId: string;
  project: {
    id: string;
    title: string;
    description: string;
    ownerId: string;
    departmentId: string;
    priority: string;
    status: string;
    budget: number;
    startDate: string | null;
    endDate: string | null;
  };
  ownerOptions: Option[];
  departmentOptions: Option[];
  onSubmit: (updated: {
    title: string;
    description: string;
    ownerId: string;
    departmentId: string;
    priority: string;
    status: string;
    budget: number;
    startDate: string | null;
    endDate: string | null;
  }) => void;
}

const statusOptions: Option[] = [
  { id: "DRAFT", label: "Draft" },
  { id: "ACTIVE", label: "Active" },
  { id: "PAUSED", label: "Paused" },
  { id: "COMPLETED", label: "Completed" },
  { id: "ARCHIVED", label: "Archived" },
];

const priorityOptions: Option[] = [
  { id: "LOW", label: "Low" },
  { id: "MEDIUM", label: "Medium" },
  { id: "HIGH", label: "High" },
  { id: "CRITICAL", label: "Critical" },
];

export default function EditProjectForm({
  formId,
  project,
  ownerOptions,
  departmentOptions,
  onSubmit,
}: EditProjectFormProps) {
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [ownerId, setOwnerId] = useState(project.ownerId);
  const [departmentId, setDepartmentId] = useState(project.departmentId);
  const [priority, setPriority] = useState(project.priority);
  const [status, setStatus] = useState(project.status);
  const [budget, setBudget] = useState(String(project.budget ?? ""));
  const [startDate, setStartDate] = useState(project.startDate ?? "");
  const [endDate, setEndDate] = useState(project.endDate ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Title is required.";
    if (!ownerId) e.ownerId = "Owner is required.";
    if (!departmentId) e.departmentId = "Department is required.";
    if (budget && (isNaN(Number(budget)) || Number(budget) < 0))
      e.budget = "Enter a valid budget.";
    if (startDate && endDate && endDate < startDate)
      e.endDate = "End date must be after start date.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      ownerId,
      departmentId,
      priority,
      status,
      budget: Number(budget) || 0,
      startDate: startDate || null,
      endDate: endDate || null,
    });
  }

  return (
    <form id={formId} onSubmit={handleSubmit}>
      <TextInput
        label="Title"
        value={title}
        onChange={setTitle}
        error={errors.title}
      />
      <TextArea
        label="Description"
        value={description}
        onChange={setDescription}
        placeholder="No description provided."
      />

      <SearchableSelect
        label="Owner"
        value={ownerId}
        onChange={setOwnerId}
        options={ownerOptions}
        error={errors.ownerId}
        placeholder="Search owners..."
      />
      <SearchableSelect
        label="Department"
        value={departmentId}
        onChange={setDepartmentId}
        options={departmentOptions}
        error={errors.departmentId}
        placeholder="Search departments..."
      />
      <SearchableSelect
        label="Priority"
        value={priority}
        onChange={setPriority}
        options={priorityOptions}
        placeholder="Search priority..."
      />
      <SearchableSelect
        label="Status"
        value={status}
        onChange={setStatus}
        options={statusOptions}
        placeholder="Search status..."
      />

      <TextInput
        label="Budget"
        value={budget}
        onChange={setBudget}
        type="number"
        error={errors.budget}
      />
      <TextInput
        label="Start Date"
        value={startDate}
        onChange={setStartDate}
        type="date"
      />
      <TextInput
        label="End Date"
        value={endDate}
        onChange={setEndDate}
        type="date"
        error={errors.endDate}
      />
    </form>
  );
}
