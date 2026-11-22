"use client";

import React from "react";
import { useProjectOnHold } from "../../hook/projects/useProjectOnHold";
import { useProjectComplete } from "../../hook/projects/useProjectComplete";


// Import this when your resume hook is ready.
// import { useProjectResume } from "@/hooks/projects/useProjectResume";
// Import this when your archive hook is ready.
// import { useProjectArchive } from "@/hooks/projects/useProjectArchive";

type ProjectStatus =
  | "DRAFT"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "ARCHIVED";

interface ProjectActionsProps {
  projectId: string;
  status: ProjectStatus;

  /**
   * Called after an action succeeds.
   * The real project page can update its local project state.
   */
  onSuccess?: (project: any) => void;

  /**
   * Styling is controlled by the real project page.
   */
  className?: string;
}

export default function ProjectActions({
  projectId,
  status,
  onSuccess,
  className = "",
}: ProjectActionsProps) {
  // ============================================================
  // EXISTING PROJECT HOOKS
  // ============================================================

  const {
    putProjectOnHold,
    loading: onHoldLoading,
    error: onHoldError,
  } = useProjectOnHold();

  const {
    completeProject,
    loading: completeLoading,
    error: completeError,
  } = useProjectComplete();

  // ============================================================
  // COMMON LOADING STATE
  // ============================================================

  const loading = onHoldLoading || completeLoading;

  // ============================================================
  // COMMON ERROR
  // ============================================================

  const error = onHoldError || completeError;

  // ============================================================
  // ON HOLD
  // ============================================================

  async function handleOnHold() {
    if (loading) return;

    const result = await putProjectOnHold(projectId);

    if (!result) return;

    onSuccess?.(result.project);
  }

  // ============================================================
  // COMPLETE
  // ============================================================

  async function handleComplete() {
    if (loading) return;

    const result = await completeProject(projectId);

    if (!result) return;

    onSuccess?.(result.project);
  }

  // ============================================================
  // ACTIONS BY PROJECT STATUS
  // ============================================================

  function renderAction() {
    switch (status) {
      // ========================================================
      // DRAFT
      // ========================================================

      case "DRAFT":
        return null;

      // ========================================================
      // ACTIVE
      // ========================================================

      case "ACTIVE":
        return (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOnHold}
              disabled={loading}
              className="project-action-onhold"
            >
              {onHoldLoading ? "Putting on hold..." : "Put on hold"}
            </button>

            <button
              type="button"
              onClick={handleComplete}
              disabled={loading}
              className="project-action-complete"
            >
              {completeLoading ? "Completing..." : "Complete"}
            </button>
          </div>
        );

      // ========================================================
      // PAUSED
      // ========================================================

      case "PAUSED":
        return (
          <button
            type="button"
            disabled
            className="project-action-resume"
          >
            Resume
          </button>
        );

      // ========================================================
      // COMPLETED
      // ========================================================

      case "COMPLETED":
        return (
          <button
            type="button"
            disabled
            className="project-action-archive"
          >
            Archive
          </button>
        );

      // ========================================================
      // ARCHIVED
      // ========================================================

      case "ARCHIVED":
        return null;

      default:
        return null;
    }
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className={className}>
      {renderAction()}

      {error && (
        <p className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}