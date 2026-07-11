// components/employee/focus/FocusWidgetActions.tsx

"use client";

import { CheckCircle2, ExternalLink, Pause, Play } from "lucide-react";
import { FocusTask } from "../../../types/focus";

interface FocusWidgetActionsProps {
  task: FocusTask;
  onPause: () => void;
  onResume: () => void;
  onSubmitProof: () => void;
}

function FocusWidgetActions({
  task,
  onPause,
  onResume,
  onSubmitProof,
}: FocusWidgetActionsProps) {
  const isSubmitted = task.status === "PROOF_SUBMITTED";
  const isPaused = task.status === "PAUSED";

  return (
    <div className="flex items-center gap-2 px-4 pb-4 pt-3.5">
      {!isSubmitted && (
        <button
          type="button"
          onClick={isPaused ? onResume : onPause}
          className="
            inline-flex flex-1 items-center justify-center gap-1.5
            rounded-[8px] h-[32px] text-[12px] font-medium
            bg-[#3A3938] text-[#EDEAE2]
            hover:bg-[#454440]
            transition-colors duration-100
          "
        >
          {isPaused ? <Play size={13} /> : <Pause size={13} />}
          {isPaused ? "Resume focus" : "Pause focus"}
        </button>
      )}

      <button
        type="button"
        onClick={onSubmitProof}
        disabled={isSubmitted}
        className="
          inline-flex flex-1 items-center justify-center gap-1.5
          rounded-[8px] h-[32px] text-[12px] font-medium
          transition-colors duration-100
          disabled:cursor-not-allowed
        "
        style={
          isSubmitted
            ? { backgroundColor: "rgba(146,183,224,0.12)", color: "#92B7E0" }
            : { backgroundColor: "#D97758", color: "#2A1712" }
        }
      >
        <CheckCircle2 size={13} />
        {isSubmitted ? "Proof submitted" : "Submit proof"}
      </button>

      <button
        type="button"
        className="
          inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center
          rounded-[8px] border border-[#3A3938] text-[#928D83]
          hover:text-[#EDEAE2] hover:border-[#4D4B47]
          transition-colors duration-100
        "
        aria-label="Open task"
      >
        <ExternalLink size={14} />
      </button>
    </div>
  );
}

export default FocusWidgetActions;
