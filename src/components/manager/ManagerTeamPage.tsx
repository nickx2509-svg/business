"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";

interface Team {
  _id: string;
  name: string;
  description?: string;
}

function ManagerTeamPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch Teams
  const fetchTeams = async () => {
    try {
      const res = await axios.get("/api/teams");
      setTeams(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch teams");
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  // Create Team
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Team name is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await axios.post("/api/teams", {
        name,
        description,
      });

      setName("");
      setDescription("");
      fetchTeams();
    } catch (err: any) {
      setError(err.response?.data?.error || "Something went wrong");
    }

    setLoading(false);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Teams</h1>

      {/* Create Team Card */}
      <div className="bg-white shadow-lg rounded-2xl p-6 mb-10 border">
        <h2 className="text-xl font-semibold mb-4">Create New Team</h2>

        <form onSubmit={handleCreateTeam} className="space-y-4">
          <input
            type="text"
            placeholder="Team Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            {loading ? "Creating..." : "Create Team"}
          </button>

          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </form>
      </div>

      {/* Team List */}
      <h2 className="text-2xl font-semibold mb-4">Your Teams</h2>

      {teams.length === 0 ? (
        <p className="text-gray-500">No teams created yet.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {teams.map((team) => (
            <div
              key={team._id}
              className="bg-white shadow-md rounded-xl p-5 border hover:shadow-xl transition"
            >
              <h3 className="text-lg font-bold">{team.name}</h3>
              <p className="text-gray-600 mt-2">
                {team.description || "No description provided."}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManagerTeamPage;
