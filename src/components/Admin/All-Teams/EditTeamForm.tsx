// components/admin/team/EditTeamForm.tsx

"use client";

import React, { useState } from "react";
import { Option, Status, Team } from "../../../types/entities";
import { TextArea, TextInput } from "../../common/FormField";
import SearchableSelect from "../../common/SearchableSelect";

interface EditTeamFormProps {
  formId: string;
  team: Team;
  managerOptions: Option[];
  departmentOptions: Option[];
  onSubmit: (updated: {
    name: string;
    description: string;
    managerId: string;
    departmentId: string;
    status: string;
  }) => void;
}

const statusOptions: Option[] = [
  { id: "ACTIVE", label: "Active" },
  { id: "ARCHIVED", label: "Archived" },
];

export default function EditTeamForm({
  formId,
  team,
  managerOptions,
  departmentOptions,
  onSubmit,
}: EditTeamFormProps) {
  const [name, setName] = useState(team.name);
  const [description, setDescription] = useState(team.description);
  const [managerId, setManagerId] = useState(team.managerId);
  const [departmentId, setDepartmentId] = useState(team.departmentId);
  const [status, setStatus] = useState<string>(team.status);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Team name is required.";
    if (!managerId) e.managerId = "Manager is required.";
    if (!departmentId) e.departmentId = "Department is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: name.trim(),
      description: description.trim(),
      managerId,
      departmentId,
      status,
    });
  }

  return (
    <form id={formId} onSubmit={handleSubmit}>
      <TextInput
        label="Team Name"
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
        label="Manager"
        value={managerId}
        onChange={setManagerId}
        options={managerOptions}
        error={errors.managerId}
        placeholder="Search managers..."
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
        label="Status"
        value={status}
        onChange={setStatus}
        options={statusOptions}
        placeholder="Search status..."
      />
    </form>
  );
}
