"use client";

import { useState } from "react";
import axios from "axios";

export function useManagerProjectConnectMember() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function connectMember(projectId: string, memberId: string) {
    try {
      setLoading(true);

      setError("");

      const res = await axios.post(
        `/api/manager/project/${projectId}/connect-member`,
        {
          memberId,
        },
      );

      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to connect member");

      return null;
    } finally {
      setLoading(false);
    }
  }

  async function removeMember(projectId: string, memberId: string) {
    try {
      setLoading(true);

      setError("");

      const res = await axios.delete(
        `/api/manager/project/${projectId}/connect-member`,
        {
          data: {
            memberId,
          },
        },
      );

      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to remove member");

      return null;
    } finally {
      setLoading(false);
    }
  }

  return {
    connectMember,
    removeMember,
    loading,
    error,
  };
}
