// hooks/employee/useDraggableWidget.ts
//
// Anchors the widget by its RIGHT/BOTTOM distance from the viewport edge
// instead of left/top pixel coordinates. That one choice is what makes
// collapse/expand and window resizing "just work" — the widget's corner
// stays pinned wherever the user left it, regardless of how wide the
// content currently is, with no manual recalculation needed.
//
// Dragging updates the DOM directly via a ref during pointermove (no
// re-render per pixel) and only commits to React state on pointerup —
// this is what makes the drag feel smooth instead of laggy.
//
// NOTE: position is intentionally NOT persisted anywhere (no localStorage,
// no backend). Every page refresh / new session resets to DEFAULT_ANCHOR.
// This is by design — do not add persistence here.
//
// Bounds checking: on every move AND on drop, the anchor is clamped against
// the current window size and the widget's own measured size, so it can
// never be dragged fully or partially off any edge of the screen (top,
// bottom, left, or right).

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

interface Anchor {
  right: number;
  bottom: number;
}

const DEFAULT_ANCHOR: Anchor = { right: 24, bottom: 24 };
const EDGE_MARGIN = 8; // minimum gap kept from any screen edge

export function useDraggableWidget() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    startX: number;
    startY: number;
    originRight: number;
    originBottom: number;
    moved: boolean;
  } | null>(null);

  const [anchor, setAnchor] = useState<Anchor>(DEFAULT_ANCHOR);
  const [ready, setReady] = useState(false);

  // Always start fresh — position is never read from storage.
  useEffect(() => {
    setAnchor(DEFAULT_ANCHOR);
    setReady(true);
  }, []);

  // Clamp a candidate (right, bottom) pair so the widget's actual box
  // stays fully inside the viewport, on every side.
  const clampToViewport = useCallback(
    (right: number, bottom: number): Anchor => {
      const el = containerRef.current;
      const width = el?.offsetWidth ?? 0;
      const height = el?.offsetHeight ?? 0;

      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      // Max allowed right/bottom = viewport size minus widget size minus margin,
      // i.e. the point at which the widget's far edge would still be on-screen.
      const maxRight = Math.max(EDGE_MARGIN, viewportW - width - EDGE_MARGIN);
      const maxBottom = Math.max(EDGE_MARGIN, viewportH - height - EDGE_MARGIN);

      const clampedRight = Math.min(Math.max(EDGE_MARGIN, right), maxRight);
      const clampedBottom = Math.min(Math.max(EDGE_MARGIN, bottom), maxBottom);

      return { right: clampedRight, bottom: clampedBottom };
    },
    [],
  );

  const applyLivePosition = useCallback((right: number, bottom: number) => {
    if (containerRef.current) {
      containerRef.current.style.right = `${right}px`;
      containerRef.current.style.bottom = `${bottom}px`;
    }
  }, []);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      (event.target as HTMLElement).setPointerCapture(event.pointerId);
      dragState.current = {
        startX: event.clientX,
        startY: event.clientY,
        originRight: anchor.right,
        originBottom: anchor.bottom,
        moved: false,
      };
    },
    [anchor],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragState.current;
      if (!drag) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;

      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;

      const rawRight = drag.originRight - dx;
      const rawBottom = drag.originBottom - dy;

      const { right, bottom } = clampToViewport(rawRight, rawBottom);

      applyLivePosition(right, bottom);
    },
    [applyLivePosition, clampToViewport],
  );

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): boolean => {
      const drag = dragState.current;
      if (!drag) return false;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;

      const rawRight = drag.originRight - dx;
      const rawBottom = drag.originBottom - dy;

      const next = clampToViewport(rawRight, rawBottom);
      setAnchor(next);

      const wasClick = !drag.moved;
      dragState.current = null;

      (event.target as HTMLElement).releasePointerCapture(event.pointerId);

      return wasClick;
    },
    [clampToViewport],
  );

  // If the window is resized (or rotated on mobile) after the widget was
  // dropped near an edge, re-clamp so it can't end up stuck off-screen.
  useEffect(() => {
    function handleResize() {
      setAnchor((prev) => clampToViewport(prev.right, prev.bottom));
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [clampToViewport]);

  return {
    containerRef,
    anchor,
    ready,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
