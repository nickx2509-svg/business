"use client";

import { Task } from "@/hook/useTask";
import PendingProofCard from "./PendingProofCard";

type Props = {
  tasks: Task[];
};

export default function PendingProofList({ tasks }: Props) {
  return (
    <div>
      <p
        className="text-[11px] font-medium uppercase tracking-widest mb-3"
        style={{ color: "#444" }}
      >
        Pending proof review
      </p>

      {tasks.length === 0 ? (
        <div
          className="flex items-center justify-center h-28 rounded-xl"
          style={{ background: "#1e1e1e" }}
        >
          <p className="text-[13px]" style={{ color: "#444" }}>
            No proofs waiting
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <PendingProofCard key={task._id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
