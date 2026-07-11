// components/admin/team/TeamList.tsx

"use client";

import React, { useState } from "react";
import TeamRow from "./TeamRow";
import EditModal from "../../common/EditModal";
import EditTeamForm from "./EditTeamForm";
import { Team, Status } from "../../../types/entities";
import { useEditTeam } from "../../../hook/admin/team/useEditTeam";

interface TeamListProps {
  teams: Team[];
  managerOptions: { id: string; label: string }[];
  departmentOptions: { id: string; label: string }[];

  onView: (team: Team) => void;
  refetch: () => Promise<void> | void;
}

export default function TeamList({
  teams,
  managerOptions,
  departmentOptions,

  onView,
  refetch,
}: TeamListProps) {
  const { updateTeam, isSaving, error: saveError } = useEditTeam();

  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  function handleEdit(team: Team, e: React.MouseEvent<HTMLButtonElement>) {
    setEditingTeam(team);
    setAnchorEl(e.currentTarget);
  }

  function closeEdit() {
    setEditingTeam(null);
    setAnchorEl(null);
  }

  async function handleSave(updated: Team) {
    if (!editingTeam) return;
    try {
      await updateTeam(editingTeam.id, {
        name: updated.name,
        description: updated.description,
        managerId: updated.managerId,
        departmentId: updated.departmentId,

        status: updated.status,
      });
      await refetch(); // refresh the parent list after successful update
      closeEdit();
    } catch {
      // error already captured in saveError, shown inside the still-open modal
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        {teams.map((team) => (
          <TeamRow
            key={team.id}
            team={team}
            onClick={() => onView(team)}
            onEdit={handleEdit}
          />
        ))}
      </div>

      {editingTeam && (
        <EditModal
          isOpen={!!editingTeam}
          onClose={closeEdit}
          anchorEl={anchorEl}
          title={`Edit ${editingTeam.name}`}
          formId="edit-team-form"
          isSaving={isSaving}
          errorMessage={saveError}
        >
          <EditTeamForm
            formId="edit-team-form"
            team={editingTeam}
            managerOptions={managerOptions}
            departmentOptions={departmentOptions}
            onSubmit={handleSave}
          />
        </EditModal>
      )}
    </>
  );
}
