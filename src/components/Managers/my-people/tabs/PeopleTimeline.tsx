// PeopleTimeline.tsx
"use client";

import React from "react";
import {
  CalendarClock,
  CheckCircle2,
  PlayCircle,
  Upload,
  ShieldCheck,
  Clock3,
} from "lucide-react";

type Props = { person?: any };

const events = [
  {
    time: "09:02 AM",
    title: "Task Committed",
    desc: "Committed 'Build Manager Dashboard'",
    icon: PlayCircle,
    color: "text-[#8ABEF5]",
  },
  {
    time: "09:08 AM",
    title: "Focus Started",
    desc: "Started focus session",
    icon: Clock3,
    color: "text-[#E6BE72]",
  },
  {
    time: "10:41 AM",
    title: "Proof Uploaded",
    desc: "Uploaded implementation screenshots",
    icon: Upload,
    color: "text-[#B9B2AA]",
  },
  {
    time: "10:48 AM",
    title: "Task Verified",
    desc: "Manager approved submitted proof",
    icon: ShieldCheck,
    color: "text-[#73D29F]",
  },
  {
    time: "11:20 AM",
    title: "Task Completed",
    desc: "Work marked as completed",
    icon: CheckCircle2,
    color: "text-[#73D29F]",
  },
];

export default function PeopleTimeline({ person }: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <div className="flex items-center gap-3">
          <CalendarClock className="text-[#8ABEF5]" size={20} />
          <div>
            <h2 className="font-heading text-[22px] text-[#F5F3EF]">
              Execution Timeline
            </h2>
            <p className="mt-1 text-[13px] text-[#7C7770] font-sans">
              Complete chronological history of this employee's work execution.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <div className="relative">
          <div className="absolute left-[18px] top-2 bottom-2 w-px bg-[#31312E]" />
          <div className="space-y-8">
            {events.map((e, i) => {
              const Icon = e.icon;
              return (
                <div key={i} className="relative flex gap-5">
                  <div className="relative z-10 w-9 h-9 rounded-full bg-[#262624] border border-[#353531] flex items-center justify-center">
                    <Icon size={16} className={e.color} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
                        {e.title}
                      </h3>
                      <span className="font-mono text-[12px] text-[#807B74]">
                        {e.time}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] text-[#8D8881] leading-6">
                      {e.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
