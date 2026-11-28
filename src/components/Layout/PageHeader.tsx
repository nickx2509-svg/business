"use client";

import PlanPill from "../billing/PlanBill";
import GlassBar from "./GlassBar";
import HeaderActions from "./HeaderActions";

export default function PageHeader({ title, detail }: { title?: string; detail?: boolean }) {
  return (
    <GlassBar>
      <div className="relative flex h-[56px] items-center gap-3 px-4 md:px-6">
        <h1 className="min-w-0 max-w-[30%] truncate text-[15px] font-medium text-fg">{title}</h1>

        {/* Dead centre of the bar, whatever the left and right sides contain */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 justify-center lg:flex">
          <div className="pointer-events-auto"><PlanPill /></div>
        </div>

        <div className="ml-auto"><HeaderActions detail={detail} /></div>
      </div>
      {/* Small screens: the plan pill moves under the bar instead of being squeezed */}
      <div className="flex justify-center pb-2 lg:hidden"><PlanPill /></div>
    </GlassBar>
  );
}