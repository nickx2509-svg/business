// hooks/useModalPosition.ts

import { useEffect, useState } from "react";

interface Position {
  top: number;
  left: number;
}

const MODAL_WIDTH = 380;
const MODAL_MAX_HEIGHT = 480;
const GAP = 8;

export function useModalPosition(
  anchorEl: HTMLElement | null,
  isOpen: boolean,
) {
  const [position, setPosition] = useState<Position>({ top: 0, left: 0 });

  useEffect(() => {
    if (!isOpen || !anchorEl) return;

    const compute = () => {
      const rect = anchorEl.getBoundingClientRect();
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      let left = rect.right + GAP;
      // flip to the left side if not enough room on the right
      if (left + MODAL_WIDTH > viewportW - GAP) {
        left = rect.left - MODAL_WIDTH - GAP;
      }
      // clamp horizontally
      left = Math.max(GAP, Math.min(left, viewportW - MODAL_WIDTH - GAP));

      let top = rect.top;
      // clamp vertically so it doesn't overflow bottom
      if (top + MODAL_MAX_HEIGHT > viewportH - GAP) {
        top = Math.max(GAP, viewportH - MODAL_MAX_HEIGHT - GAP);
      }

      setPosition({ top, left });
    };

    compute();
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", compute, true);
    return () => {
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", compute, true);
    };
  }, [anchorEl, isOpen]);

  return position;
}
