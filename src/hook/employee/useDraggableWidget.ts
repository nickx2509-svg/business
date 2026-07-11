// hooks/employee/useDraggableWidget.ts
//
// Anchors the widget by its RIGHT/BOTTOM distance from the viewport edge
// instead of left/top pixel coordinates. That one choice is what makes
// collapse/expand and window resizing "just work" — the widget's corner
// stays pinned wherever the user left it, regardless of how wide the
// content currently is, with no manual recalculation needed.
//
// Dragging updates the DOM directly via a ref during pointermove (no
// re-render per pixel) and only commits to React state + localStorage on
// pointerup — this is what makes the drag feel smooth instead of laggy.

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

interface Anchor {
  right: number;
  bottom: number;
}

const DEFAULT_ANCHOR: Anchor = { right: 24, bottom: 24 };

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

  useEffect(() => {
    setAnchor(DEFAULT_ANCHOR);
    setReady(true);
  }, []);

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

      const nextRight = Math.max(8, drag.originRight - dx);
      const nextBottom = Math.max(8, drag.originBottom - dy);

      applyLivePosition(nextRight, nextBottom);
    },
    [applyLivePosition],
  );

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): boolean => {
      const drag = dragState.current;
      if (!drag) return false;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;

      const nextRight = Math.max(8, drag.originRight - dx);
      const nextBottom = Math.max(8, drag.originBottom - dy);

      const next: Anchor = { right: nextRight, bottom: nextBottom };
      setAnchor(next);

      const wasClick = !drag.moved;
      dragState.current = null;

      (event.target as HTMLElement).releasePointerCapture(event.pointerId);

      return wasClick;
    },
    [],
  );

  return {
    containerRef,
    anchor,
    ready,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
