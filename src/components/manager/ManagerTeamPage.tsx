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

function ManagerTeamPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch Teams
  const fetchTeams = async () => {
    const res = await axios.get("/api/teams");
    setTeams(res.data);
  };

  // Fetch Employees
  const fetchEmployees = async () => {
    const res = await axios.get("/api/members");
    setEmployees(res.data);
  };

  useEffect(() => {
    fetchTeams();
    fetchEmployees();
  }, []);

  // Create Team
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

  // Add Member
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

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Teams</h1>

      {/* Create Team */}
      <div className="bg-white shadow rounded-xl p-6 mb-10 border">
        <h2 className="text-xl font-semibold mb-4">Create Team</h2>

        <form onSubmit={handleCreateTeam} className="space-y-4">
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

          <button
            type="submit"
            className="bg-blue-600 text-white px-5 py-2 rounded"
          >
            {loading ? "Creating..." : "Create Team"}
          </button>
        </form>
      </div>

      {/* Select Team */}
      <div className="mb-6">
        <label className="block mb-2 font-medium">Select Team</label>
        <select
          className="border px-4 py-2 rounded w-full"
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value)}
        >
          <option value="">-- Select Team --</option>
          {teams.map((team) => (
            <option key={team._id} value={team._id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>

      {/* Employee List */}
      <h2 className="text-xl font-semibold mb-4">Company Employees</h2>

      <div className="grid md:grid-cols-2 gap-4">
        {employees.map((emp) => (
          <div
            key={emp.userId._id}
            className="border rounded p-4 flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">{emp.userId.name}</p>
              <p className="text-sm text-gray-500">{emp.userId.email}</p>
            </div>

            <button
              onClick={() => handleAddMember(emp.userId._id)}
              className="bg-green-600 text-white px-4 py-1 rounded"
            >
              Add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManagerTeamPage;
