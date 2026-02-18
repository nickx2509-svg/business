import React from "react";

function TaskDetailPanel({ task }: any) {
  if (!task) {
    return (
      <div className=" flex-1 gap-6 flex flex-col bg-black p-8 overflow-y-auto items-center justify-center">
        Select a task to see details
      </div>
    );
  }
  return (
    <div className="flex-1 flex-col space-y-5 flex bg-black p-8 overflow-y-auto items-center justify-center  ">
      <h2 className="text-2xl font-bold mb-4"> {task.title}</h2>
      <p className="mb-4 text-gray-600">{task.description}</p>
      <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
        commit
      </button>
    </div>
  );
}

export default TaskDetailPanel;
