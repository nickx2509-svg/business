"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { validateSlug, SLUG_MESSAGES } from "../lib/slugRules";

export type SlugStatus = "idle" | "invalid" | "checking" | "available" | "taken" | "error";

type State = {
  status: SlugStatus;
  message?: string;
  suggestion?: string | null;
};

export function useSlugCheck(slug: string): State {
  const [state, setState] = useState<State>({ status: "idle" });

  useEffect(() => {
    // Nothing typed yet
    if (!slug) {
      setState({ status: "idle" });
      return;
    }

    // 1. Format check on the device. No network needed.
    const problem = validateSlug(slug);
    if (problem) {
      setState({ status: "invalid", message: SLUG_MESSAGES[problem] });
      return;
    }

    // 2. Ask the server, but only after the user stops typing for 400ms
    setState({ status: "checking" });
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const res = await axios.get("/api/onboarding/slug", {
          params: { slug },
          signal: controller.signal,
        });
        if (res.data.available) {
          setState({ status: "available" });
        } else {
          setState({
            status: res.data.reason === "TAKEN" ? "taken" : "invalid",
            message: res.data.message,
            suggestion: res.data.suggestion ?? null,
          });
        }
      } catch (err) {
        if (axios.isCancel(err)) return; // user typed again, ignore the old request
        const tooMany = axios.isAxiosError(err) && err.response?.status === 429;
        setState({
          status: "error",
          message: tooMany
            ? "Too many checks. Wait a moment."
            : "Could not check this address. Try again.",
        });
      }
    }, 400);

    // Cleanup: typing again cancels the timer and the old request
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [slug]);

  return state;
}