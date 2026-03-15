// Example — Employee TasksHeader.tsx
"use client";

import { useState } from "react";
import CreateTaskModal from "../../Layout/models/CreateTaskModel";

type Props = {
  name: string;
  totalCount: number;
  refetch: () => void; // ← add this prop
};

export default function TasksHeader({ name, totalCount, refetch }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-[20px] font-medium text-foreground">My Tasks</h1>
          <p className="text-[13px] text-muted mt-1">
            {totalCount} task{totalCount !== 1 ? "s" : ""} assigned to you,{" "}
            {name}
          </p>
        </div>

        <button
          onClick={() => setOpen(true)}
          className="text-[12px] px-4 py-2 rounded-lg transition-colors"
          style={{
            background: "#1e1640",
            color: "#8b7cf6",
            border: "1px solid #2d2358",
          }}
        >
          + New Task
        </button>
      </div>

      {open && (
        <CreateTaskModal onClose={() => setOpen(false)} onSuccess={refetch} />
      )}
    </>
  );
}
