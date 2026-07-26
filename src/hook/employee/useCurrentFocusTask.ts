"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { FocusTask, UseCurrentFocusTaskResult } from "../../types/focus";

let currentTask: FocusTask | null = null;
let hasLoadedOnce = false;
let inFlight: Promise<void> | null = null;

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

async function fetchCurrentFocusTask(): Promise<void> {
  if (inFlight) return inFlight;

  inFlight = (async () => {
    try {
      const { data } = await axios.get("/api/focus/current");
      if (data?.task) {
        currentTask = {
          ...data.task,
          proofSubmitted: data.task.status === "PROOF_SUBMITTED",
        };
      } else {
        currentTask = null;
      }
    } catch {
      currentTask = null;
    } finally {
      hasLoadedOnce = true;
      inFlight = null;
      notify();
    }
  })();

  return inFlight;
}

export function useCurrentFocusTask(): UseCurrentFocusTaskResult {
  const [, forceRender] = useState(0);
  const [loading, setLoading] = useState(!hasLoadedOnce);

  useEffect(() => {
    const listener = () => forceRender((n) => n + 1);
    listeners.add(listener);

    if (!hasLoadedOnce) {
      setLoading(true);
      fetchCurrentFocusTask().finally(() => setLoading(false));
    }

    return () => {
      listeners.delete(listener);
    };
  }, []);

  const refetch = useCallback(async () => {
    setLoading(true);
    await fetchCurrentFocusTask();
    setLoading(false);
  }, []);

  // These now take the task the backend actually returned (from stop-focus /
  // start-focus / submit-proof), so focusAccumulatedSeconds and
  // focusSessionStartedAt stay accurate instead of being guessed on the
  // client. Falling back to a bare status flip if no patch is passed keeps
  // this backwards compatible, but every call site below now passes the
  // real server response.
  const pauseFocus = useCallback((serverTask?: FocusTask) => {
    if (!currentTask) return;
    currentTask = serverTask
      ? { ...currentTask, ...serverTask }
      : { ...currentTask, status: "PAUSED" };
    notify();
  }, []);

  const resumeFocus = useCallback((serverTask?: FocusTask) => {
    if (!currentTask) return;
    currentTask = serverTask
      ? { ...currentTask, ...serverTask }
      : { ...currentTask, status: "IN_FOCUS" };
    notify();
  }, []);

  const submitProof = useCallback((serverTask?: FocusTask) => {
    if (!currentTask) return;
    currentTask = serverTask
      ? { ...currentTask, ...serverTask, proofSubmitted: true }
      : { ...currentTask, status: "PROOF_SUBMITTED", proofSubmitted: true };
    notify();
  }, []);

  return {
    task: currentTask,
    loading,
    hasFocusedTask: currentTask !== null,
    pauseFocus,
    resumeFocus,
    submitProof,
    refetch,
  };
}
