"use client";

import { useCallback, useEffect, useState } from "react";

type Prefs = { compact: boolean; wide: boolean };
const KEY = "argus-view";

function apply(p: Prefs) {
  const root = document.documentElement;
  root.toggleAttribute("data-compact", p.compact);
  root.toggleAttribute("data-wide", p.wide);
}

export function useViewPrefs() {
  const [prefs, setPrefs] = useState<Prefs>({ compact: false, wide: false });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as Prefs | null;
      if (saved) {
        setPrefs(saved);
        apply(saved);
      }
    } catch {}
  }, []);

  const toggle = useCallback((name: keyof Prefs) => {
    setPrefs((current) => {
      const next = { ...current, [name]: !current[name] };
      apply(next);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  return { prefs, toggle };
}