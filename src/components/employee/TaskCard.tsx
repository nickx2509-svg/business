import React from "react";

type Props = {
  task: any;
  isActive: boolean;
  onClick: () => void;
};
function TaskCard({ task, isActive, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`p-3 mb-2 rounded cursor-pointer border 
        ${isActive ? "bg-white/5 border-gray-400" : "bg-black"}
      `}
    >
      <h4 className="font-semibold text-white">{task.title}</h4>
      <p className="text-sm text-gray-500">{task.status}</p>
    </div>
  );
}

export default TaskCard;
