// components/shared/modals/CreateTaskModal.tsx
"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useCreateTask } from "@/hook/useCreateTask";
import { useAssignees } from "@/hook/useAssignees";

type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function CreateTaskModal({ onClose, onSuccess }: Props) {
  const { createTask, loading, error } = useCreateTask();
  const { assignees, loading: assigneesLoading } = useAssignees();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedToUserId, setAssignedTo] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<
    "LOW" | "MEDIUM" | "HIGH" | "URGENT"
  >("MEDIUM");
  const [proofRequired, setProofRequired] = useState(false);
  const [expectedMinutes, setExpectedMinutes] = useState("");

  async function handleSubmit() {
    if (!title.trim()) return;

    await createTask(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        assignedToUserId: assignedToUserId || undefined,
        deadline: deadline || undefined,
        priority,
        proofRequired,
        expectedMinutes: expectedMinutes
          ? parseInt(expectedMinutes)
          : undefined,
      },
      () => {
        onSuccess();
        onClose();
      },
    );
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl flex flex-col"
        style={{
          background: "#242424",
          border: "1px solid #2e2e2e",
          maxHeight: "90vh",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: "1px solid #2e2e2e" }}
        >
          <p className="text-[14px] font-medium text-foreground">New Task</p>
          <button
            onClick={onClose}
            className="text-muted hover:text-foreground transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* body */}
        <div className="flex flex-col gap-4 px-6 py-5 overflow-y-auto">
          {/* title */}
          <div>
            <label
              className="block text-[11px] uppercase tracking-wider mb-1.5"
              style={{ color: "#555" }}
            >
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
              style={{
                background: "#1a1a1a",
                border: "1px solid #2e2e2e",
              }}
              autoFocus
            />
          </div>

          {/* description */}
          <div>
            <label
              className="block text-[11px] uppercase tracking-wider mb-1.5"
              style={{ color: "#555" }}
            >
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl text-[13px] text-foreground outline-none resize-none"
              style={{
                background: "#1a1a1a",
                border: "1px solid #2e2e2e",
              }}
            />
          </div>

          {/* assign to + priority row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                className="block text-[11px] uppercase tracking-wider mb-1.5"
                style={{ color: "#555" }}
              >
                Assign to
              </label>
              <select
                value={assignedToUserId}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-[13px] text-foreground outline-none cursor-pointer"
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #2e2e2e",
                }}
              >
                <option value="">Select person</option>
                {assigneesLoading ? (
                  <option disabled>Loading...</option>
                ) : (
                  assignees.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.name} ({a.role})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                className="block text-[11px] uppercase tracking-wider mb-1.5"
                style={{ color: "#555" }}
              >
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(
                    e.target.value as "LOW" | "MEDIUM" | "HIGH" | "URGENT",
                  )
                }
                className="w-full px-3 py-2.5 rounded-xl text-[13px] text-foreground outline-none cursor-pointer"
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #2e2e2e",
                }}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          {/* deadline + expected time row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                className="block text-[11px] uppercase tracking-wider mb-1.5"
                style={{ color: "#555" }}
              >
                Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-[13px] text-foreground outline-none cursor-pointer"
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #2e2e2e",
                  colorScheme: "dark",
                }}
              />
            </div>

            <div>
              <label
                className="block text-[11px] uppercase tracking-wider mb-1.5"
                style={{ color: "#555" }}
              >
                Est. minutes
              </label>
              <input
                type="number"
                value={expectedMinutes}
                onChange={(e) => setExpectedMinutes(e.target.value)}
                placeholder="60"
                min="0"
                className="w-full px-3 py-2.5 rounded-xl text-[13px] text-foreground outline-none"
                style={{
                  background: "#1a1a1a",
                  border: "1px solid #2e2e2e",
                }}
              />
            </div>
          </div>

          {/* proof required toggle */}
          <div className="flex items-center justify-between py-1">
            <div>
              <p className="text-[13px] text-foreground">Proof required</p>
              <p className="text-[11px] text-muted mt-0.5">
                Employee must upload proof to complete
              </p>
            </div>
            <button
              onClick={() => setProofRequired(!proofRequired)}
              className="relative w-10 h-5 rounded-full transition-colors duration-200 shrink-0"
              style={{
                background: proofRequired ? "#3aaa6e" : "#333",
              }}
            >
              <div
                className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-200"
                style={{
                  background: "#fff",
                  left: proofRequired ? "calc(100% - 18px)" : "2px",
                }}
              />
            </button>
          </div>

          {/* error */}
          {error && (
            <p className="text-[12px]" style={{ color: "#c0504f" }}>
              {error}
            </p>
          )}
        </div>

        {/* footer */}
        <div
          className="flex items-center justify-end gap-3 px-6 py-4 shrink-0"
          style={{ borderTop: "1px solid #2e2e2e" }}
        >
          <button
            onClick={onClose}
            className="text-[13px] text-muted hover:text-foreground transition-colors px-4 py-2"
          >
            Cancel
          </button>
          <button
            disabled={loading || !title.trim()}
            onClick={handleSubmit}
            className="text-[13px] px-5 py-2 rounded-xl disabled:opacity-40 transition-colors font-medium"
            style={{
              background: "#1e1640",
              color: "#8b7cf6",
              border: "1px solid #2d2358",
            }}
          >
            {loading ? "Creating..." : "Create Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
