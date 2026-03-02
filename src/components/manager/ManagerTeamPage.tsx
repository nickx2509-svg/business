"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";

interface Team {
  _id: string;
  name: string;
  description?: string;
}

interface Employee {
  userId: {
    _id: string;
    name: string;
    email: string;
  };
}

interface Task {
  _id: string;
  title: string;
  status: string;
  priority: string;
  assignedToUserId?: string;
}

function ManagerTeamPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");

  const [taskTitle, setTaskTitle] = useState("");
  const [assignedUserId, setAssignedUserId] = useState<string>("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================
  // FETCH TEAMS
  // =========================
  const fetchTeams = async () => {
    const res = await axios.get("/api/teams");
    setTeams(res.data);
  };

  // =========================
  // FETCH EMPLOYEES
  // =========================
  const fetchEmployees = async () => {
    const res = await axios.get("/api/members");
    setEmployees(res.data);
  };

  // =========================
  // FETCH TASKS (Manager view)
  // =========================
  const fetchTasks = async () => {
    const res = await axios.get("/api/tasks?view=all");
    setTasks(res.data.tasks);
  };

  useEffect(() => {
    fetchTeams();
    fetchEmployees();
    fetchTasks();
  }, []);

  // =========================
  // CREATE TEAM
  // =========================
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    await axios.post("/api/teams", { name, description });

    setName("");
    setDescription("");
    fetchTeams();
    setLoading(false);
  };

  // =========================
  // ADD MEMBER TO TEAM
  // =========================
  const handleAddMember = async (userId: string) => {
    if (!selectedTeamId) {
      alert("Select a team first");
      return;
    }

    await axios.post(`/api/teams/${selectedTeamId}/members`, {
      userId,
    });

    alert("Added to team");
  };

  // =========================
  // CREATE TASK
  // =========================
  const handleCreateTask = async () => {
    if (!taskTitle.trim()) {
      alert("Task title required");
      return;
    }

    await axios.post("/api/tasks", {
      title: taskTitle,
      assignedToUserId: assignedUserId || null,
      priority: "MEDIUM",
    });

    setTaskTitle("");
    setAssignedUserId("");
    fetchTasks();
  };

  // =========================
  // COMMIT TASK (example)
  // =========================
  const handleCommit = async (taskId: string) => {
    await axios.post(`/api/tasks/${taskId}/commit`);
    fetchTasks();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10">
      {/* ================= TEAM SECTION ================= */}
      <div>
        <h1 className="text-3xl font-bold mb-6">My Teams</h1>

        <form onSubmit={handleCreateTeam} className="space-y-3 mb-6">
          <input
            type="text"
            placeholder="Team Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded px-4 py-2"
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded px-4 py-2"
          />
          <button className="bg-blue-600 text-white px-5 py-2 rounded">
            Create Team
          </button>
        </form>

        <select
          className="border px-4 py-2 rounded w-full mb-6"
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value)}
        >
          <option value="">Select Team</option>
          {teams.map((team) => (
            <option key={team._id} value={team._id}>
              {team.name}
            </option>
          ))}
        </select>

        <div className="grid md:grid-cols-2 gap-4">
          {employees.map((emp) => (
            <div
              key={emp.userId._id}
              className="border rounded p-4 flex justify-between"
            >
              <div>
                <p>{emp.userId.name}</p>
                <p className="text-sm text-gray-500">{emp.userId.email}</p>
              </div>
              <button
                onClick={() => handleAddMember(emp.userId._id)}
                className="bg-green-600 text-white px-3 py-1 rounded"
              >
                Add
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ================= TASK SECTION ================= */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Create Task</h2>

        <input
          type="text"
          placeholder="Task Title"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          className="w-full border rounded px-4 py-2 mb-3"
        />

        <select
          value={assignedUserId}
          onChange={(e) => setAssignedUserId(e.target.value)}
          className="border px-4 py-2 rounded w-full mb-3"
        >
          <option value="">Assign to...</option>
          {employees.map((emp) => (
            <option key={emp.userId._id} value={emp.userId._id}>
              {emp.userId.name}
            </option>
          ))}
        </select>

        <button
          onClick={handleCreateTask}
          className="bg-purple-600 text-white px-5 py-2 rounded"
        >
          Create Task
        </button>
      </div>

      {/* ================= TASK LIST ================= */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Team Tasks</h2>

        {tasks.map((task) => (
          <div
            key={task._id}
            className="border p-4 rounded mb-3 flex justify-between"
          >
            <div>
              <p className="font-semibold">{task.title}</p>
              <p className="text-sm text-gray-500">
                {task.status} | {task.priority}
              </p>
            </div>

            {task.status === "QUEUED" && (
              <button
                onClick={() => handleCommit(task._id)}
                className="bg-orange-600 text-white px-3 py-1 rounded"
              >
                Commit
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManagerTeamPage;
