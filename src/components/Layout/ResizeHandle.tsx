"use client";

import type { useResizable } from "./useResizable";

type Props = {
  handle: ReturnType<typeof useResizable>["handleProps"];
  dragging: boolean;
  label: string;
  showRest?: boolean; // draw the 1px border line when idle
};

// A thin line on the panel's right edge. 1px idle, 2px on hover or drag.
export default function ResizeHandle({ handle, dragging, label, showRest = true }: Props) {
  return (
    <div
      {...handle}
      aria-label={label}
      className="group absolute right-0 top-0 z-20 hidden h-full w-2 translate-x-1/2 cursor-col-resize outline-none md:block"
    >
      <div
        className={`absolute inset-y-0 left-1/2 -translate-x-1/2 transition-[width,background-color] duration-100 ${
          dragging
           ? "w-0.5 bg-white/50"
: `w-px ${showRest ? "bg-white/10" : "bg-transparent"} group-hover:w-0.5 group-hover:bg-white/40 group-focus-visible:w-0.5 group-focus-visible:bg-white/40`
        }`}
      />
    </div>
  );
}