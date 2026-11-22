"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Options = { key: string; initial: number; min: number; max: number; step?: number };

export function useResizable({ key, initial, min, max, step = 16 }: Options) {
  const ref = useRef<HTMLElement>(null); // put this on the panel element
  const widthRef = useRef(initial);
  const [width, setWidth] = useState(initial);
  const [dragging, setDragging] = useState(false);

  const clamp = useCallback(
    (n: number) => Math.min(max, Math.max(min, Math.round(n))),
    [min, max],
  );

  // Load the saved width once
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(key));
      if (saved) {
        const w = clamp(saved);
        widthRef.current = w;
        setWidth(w);
      }
    } catch {}
  }, [key, clamp]);

  const commit = (w: number) => {
    widthRef.current = w;
    setWidth(w);
  };

  const save = () => {
    try {
      localStorage.setItem(key, String(widthRef.current));
    } catch {}
  };

  const handleProps = {
    role: "separator" as const,
    "aria-orientation": "vertical" as const,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": width,
    tabIndex: 0,
    title: "Drag to resize. Double-click to reset.",
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging || !ref.current) return;
      commit(clamp(e.clientX - ref.current.getBoundingClientRect().left));
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
      save();
    },
    onPointerCancel: () => {
      setDragging(false);
      save();
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      let next: number | null = null;
      if (e.key === "ArrowLeft") next = clamp(widthRef.current - step);
      if (e.key === "ArrowRight") next = clamp(widthRef.current + step);
      if (e.key === "Home") next = initial;
      if (next === null) return;
      e.preventDefault();
      commit(next);
      save();
    },
    onDoubleClick: () => {
      commit(initial);
      save();
    },
  };

  return { ref, width, dragging, handleProps };
}
