import React from "react";
type Props = {
  tasks: {
    id: string;
    title: string;
    assignedBy: string;
    deadline: string;
    priority: string;
    status: string;
  }[];
};

function PendingCard({ tasks }: Props) {
  return (
    <div
      className="
  h-[550px]
  rounded-[20px]
  border
  border-white/10
  bg-[#272724]
  p-6
"
    >
      {" "}
      <div className="space-y-4">
        {tasks.map((task, index) => (
          <div
            key={index}
            className="
      p-4
      rounded-xl
      border
      border-white/5
      space-y-4
      bg-white/[0.02]
    "
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#F5F3EF] font-medium">{task.title}</p>

                <p className="text-sm text-[#A8A29E] mt-1">
                  Due {new Date(task.deadline).toLocaleDateString()}
                </p>
                <p className="text-sm text-[#A8A29E] mt-1">
                  Assigned by {task.assignedBy}
                </p>
                <div className="flex gap-2 mt-2">
                  <span className="text-xs text-[#438BF7]">{task.status}</span>
                </div>
              </div>

              <span
                className={`
    px-3
    py-1
    rounded-full
    text-xs
    font-medium
    ${
      task.priority === "HIGH"
        ? "bg-red-500/10 text-red-400"
        : task.priority === "MEDIUM"
          ? "bg-yellow-500/10 text-yellow-400"
          : "bg-green-500/10 text-green-400"
    }
  `}
              >
                {task.priority}
              </span>
            </div>
          </div>
        ))}
        <div className="mt-6 pt-4 border-t border-white/5">
          <button
            className="
      text-[#438BF7]
      text-sm
      font-medium
      hover:underline
    "
          >
            View All Tasks →
          </button>
        </div>
      </div>
    </div>
  );
}

export default PendingCard;
