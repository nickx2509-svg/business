"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { FocusTask, UseCurrentFocusTaskResult } from "../../types/focus";

export function useCurrentFocusTask(): UseCurrentFocusTaskResult {
  const [task, setTask] = useState<FocusTask | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadTask() {
      try {
        setLoading(true);

        const { data } = await axios.get("/api/focus/current");

        console.log("API DATA:", data);
        if (!cancelled) {
          if (data.task) {
            setTask({
              ...data.task,
              proofSubmitted: data.task.status === "PROOF_SUBMITTED",
            });
            console.log("SETTING TASK:", data.task);
          } else {
            setTask(null);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setTask(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTask();

    return () => {
      cancelled = true;
    };
  }, []);

  const pauseFocus = useCallback(() => {
    setTask((prev) =>
      prev
        ? {
            ...prev,
            status: "PAUSED",
          }
        : prev,
    );
  }, []);

  const resumeFocus = useCallback(() => {
    setTask((prev) =>
      prev
        ? {
            ...prev,
            status: "IN_FOCUS",
          }
        : prev,
    );
  }, []);

  const submitProof = useCallback(() => {
    setTask((prev) =>
      prev
        ? {
            ...prev,
            status: "PROOF_SUBMITTED",
            proofSubmitted: true,
          }
        : prev,
    );
  }, []);

  return {
    task,
    loading,
    hasFocusedTask: task !== null,
    pauseFocus,
    resumeFocus,
    submitProof,
  };
}
