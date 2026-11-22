// hooks/admin/useDepartmentTeams.ts

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

export interface DepartmentTeam {
  _id: string;
  name: string;
  description?: string;
  managerId?: {
    _id: string;
    name?: string;
    email?: string;
  } | null;
  memberIds?: string[];
  memberCount?: number;
  active?: boolean;
  status?: "PENDING" | "ACTIVE" | "REJECTED";
  departmentId?: string | null;
  assigned?: boolean;
}

interface TeamsResponse {
  success?: boolean;
  teams?: DepartmentTeam[];
  data?: DepartmentTeam[];
  message?: string;
}

interface TeamResponse {
  success?: boolean;
  team?: DepartmentTeam;
  data?: DepartmentTeam;
  message?: string;
}

interface UseDepartmentTeamsReturn {
  allTeams: DepartmentTeam[];
  connectedTeams: DepartmentTeam[];
  availableTeams: DepartmentTeam[];

  loading: boolean;
  saving: boolean;
  error: string | null;

  connectTeam: (teamId: string) => Promise<DepartmentTeam | null>;
  disconnectTeam: (teamId: string) => Promise<DepartmentTeam | null>;
  refresh: () => Promise<void>;
  clearError: () => void;
}

function getTeamsFromResponse(
  responseData: TeamsResponse | DepartmentTeam[],
): DepartmentTeam[] {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  if (Array.isArray(responseData.teams)) {
    return responseData.teams;
  }

  if (Array.isArray(responseData.data)) {
    return responseData.data;
  }

  return [];
}

function getTeamFromResponse(
  responseData: TeamResponse | DepartmentTeam,
): DepartmentTeam {
  if ("team" in responseData && responseData.team) {
    return responseData.team;
  }

  if ("data" in responseData && responseData.data) {
    return responseData.data;
  }

  return responseData as DepartmentTeam;
}

export function useDepartmentTeams(
  departmentId?: string | null,
): UseDepartmentTeamsReturn {
  const [allTeams, setAllTeams] = useState<DepartmentTeam[]>([]);
  const [connectedTeams, setConnectedTeams] = useState<DepartmentTeam[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTeams = useCallback(async () => {
    if (!departmentId) {
      setAllTeams([]);
      setConnectedTeams([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [allTeamsResponse, connectedTeamsResponse] =
        await Promise.all([
          axios.get<TeamsResponse | DepartmentTeam[]>("/api/admin/team"),
          axios.get<TeamsResponse | DepartmentTeam[]>(
            `/api/admin/departments/${departmentId}/team`,
          ),
        ]);

      const allTeamsResult = getTeamsFromResponse(allTeamsResponse.data);
      const connectedTeamsResult = getTeamsFromResponse(
        connectedTeamsResponse.data,
      );

      setAllTeams(allTeamsResult);
      setConnectedTeams(connectedTeamsResult);
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setError(
          err.response?.data?.message ||
            "Failed to load department teams. Please try again.",
        );
      } else {
        setError("Failed to load department teams. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    void fetchTeams();
  }, [fetchTeams]);

  /**
   * Available teams are teams that are not assigned
   * to any department.
   *
   * A team assigned to another department is intentionally
   * excluded because Team.departmentId is singular.
   */
  const availableTeams = useMemo(() => {
    const connectedIds = new Set(
      connectedTeams.map((team) => String(team._id)),
    );

    return allTeams.filter((team) => {
      const teamId = String(team._id);

      const isAlreadyConnected = connectedIds.has(teamId);

      const isAssignedToAnotherDepartment =
        Boolean(team.departmentId) &&
        String(team.departmentId) !== String(departmentId);

      return !isAlreadyConnected && !isAssignedToAnotherDepartment;
    });
  }, [allTeams, connectedTeams, departmentId]);

  const connectTeam = useCallback(
    async (teamId: string): Promise<DepartmentTeam | null> => {
      if (!departmentId) {
        setError("A department must be selected.");
        return null;
      }

      if (!teamId) {
        setError("A team must be selected.");
        return null;
      }

      try {
        setSaving(true);
        setError(null);

        const response = await axios.post<TeamResponse | DepartmentTeam>(
          `/api/admin/departments/${departmentId}/teams/${teamId}`,
        );

        const connectedTeam = getTeamFromResponse(response.data);

        const updatedTeam: DepartmentTeam = {
          ...connectedTeam,
          departmentId,
          assigned: true,
        };

        setAllTeams((previousTeams) =>
          previousTeams.map((team) =>
            String(team._id) === String(teamId)
              ? updatedTeam
              : team,
          ),
        );

        setConnectedTeams((previousTeams) => {
          const alreadyConnected = previousTeams.some(
            (team) => String(team._id) === String(teamId),
          );

          if (alreadyConnected) {
            return previousTeams.map((team) =>
              String(team._id) === String(teamId) ? updatedTeam : team,
            );
          }

          return [...previousTeams, updatedTeam];
        });

        return updatedTeam;
      } catch (err) {
        if (axios.isAxiosError<{ message?: string }>(err)) {
          setError(
            err.response?.data?.message ||
              "Failed to connect team. Please try again.",
          );
        } else {
          setError("Failed to connect team. Please try again.");
        }

        return null;
      } finally {
        setSaving(false);
      }
    },
    [departmentId],
  );

  const disconnectTeam = useCallback(
    async (teamId: string): Promise<DepartmentTeam | null> => {
      if (!departmentId) {
        setError("A department must be selected.");
        return null;
      }

      if (!teamId) {
        setError("A team must be selected.");
        return null;
      }

      try {
        setSaving(true);
        setError(null);

        const response = await axios.delete<TeamResponse | DepartmentTeam>(
          `/api/admin/departments/${departmentId}/teams/${teamId}`,
        );

        const disconnectedTeam = getTeamFromResponse(response.data);

        const updatedTeam: DepartmentTeam = {
          ...disconnectedTeam,
          departmentId: null,
          assigned: false,
        };

        setConnectedTeams((previousTeams) =>
          previousTeams.filter(
            (team) => String(team._id) !== String(teamId),
          ),
        );

        setAllTeams((previousTeams) =>
          previousTeams.map((team) =>
            String(team._id) === String(teamId)
              ? updatedTeam
              : team,
          ),
        );

        return updatedTeam;
      } catch (err) {
        if (axios.isAxiosError<{ message?: string }>(err)) {
          setError(
            err.response?.data?.message ||
              "Failed to disconnect team. Please try again.",
          );
        } else {
          setError("Failed to disconnect team. Please try again.");
        }

        return null;
      } finally {
        setSaving(false);
      }
    },
    [departmentId],
  );

  const refresh = useCallback(async () => {
    await fetchTeams();
  }, [fetchTeams]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    allTeams,
    connectedTeams,
    availableTeams,
    loading,
    saving,
    error,
    connectTeam,
    disconnectTeam,
    refresh,
    clearError,
  };
}

export default useDepartmentTeams;