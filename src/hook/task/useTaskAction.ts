"use client";

import axios from "axios";
import { useState } from "react";

export function useTaskActions() {
  const [loading, setLoading] = useState(false); // commit/verify/reject/events/proofs
  const [pauseLoading, setPauseLoading] = useState(false); // start/stop focus
  const [submitLoading, setSubmitLoading] = useState(false); // submit proof
  const [error, setError] = useState<string | null>(null);

  async function commitTask(taskId: string) {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.post(`/api/tasks/${taskId}/commit`);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Commit failed");
    } finally {
      setLoading(false);
    }
  }

  async function startTask(taskId: string) {
    try {
      setPauseLoading(true);
      setError(null);
      const res = await axios.post(`/api/tasks/${taskId}/start-focus`);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Start failed");
    } finally {
      setPauseLoading(false);
    }
  }

  async function stopTask(taskId: string) {
    try {
      setPauseLoading(true);
      setError(null);
      const res = await axios.post(`/api/tasks/${taskId}/stop-focus`);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Stop failed");
    } finally {
      setPauseLoading(false);
    }
  }

  async function submitProof(
    taskId: string,
    payload: {
      summary?: string;
      githubLink?: string;
      previewLink?: string;
      file?: File | null;
    },
  ) {
    try {
      setSubmitLoading(true);
      setError(null);

      const formData = new FormData();
      if (payload.file) formData.append("file", payload.file);
      if (payload.summary) formData.append("summary", payload.summary);
      if (payload.githubLink) formData.append("githubLink", payload.githubLink);
      if (payload.previewLink)
        formData.append("previewLink", payload.previewLink);

      const res = await axios.post(
        `/api/tasks/${taskId}/submit-proof`,
        formData,
      );

      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Submit proof failed");
    } finally {
      setSubmitLoading(false);
    }
  }

  async function verifyTask(taskId: string, reviewNote?: string) {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.post(`/api/tasks/${taskId}/verify`, {
        reviewNote,
      });
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Verify failed");
    } finally {
      setLoading(false);
    }
  }

  async function rejectTask(taskId: string, reviewNote?: string) {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.post(`/api/tasks/${taskId}/reject`, {
        reviewNote,
      });
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Reject failed");
    } finally {
      setLoading(false);
    }
  }

  async function taskEvent(taskId: string) {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`/api/tasks/${taskId}/events`);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Fetch events failed");
    } finally {
      setLoading(false);
    }
  }

  async function getProofs(taskId: string) {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`/api/tasks/${taskId}/proofs`);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Fetch proofs failed");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return {
    commitTask,
    startTask,
    stopTask,
    submitProof,
    getProofs,
    verifyTask,
    rejectTask,
    taskEvent,
    loading,
    pauseLoading,
    submitLoading,
    error,
  };
}
