// PeopleActivity.tsx
"use client";

import React from "react";
import {
  MessageSquare,
  Bell,
  FolderOpen,
  Upload,
  Users,
  CheckCircle2,
  LogIn,
} from "lucide-react";

type Props = {
  person?: any;
};

const activities = [
  {
    time: "2 min ago",
    title: "Commented on Task",
    description: "Added implementation notes to 'Build Manager Dashboard'.",
    icon: MessageSquare,
    color: "text-[#8ABEF5]",
  },
  {
    time: "18 min ago",
    title: "Uploaded File",
    description: "Uploaded proof screenshot for verification.",
    icon: Upload,
    color: "text-[#B9B2AA]",
  },
  {
    time: "35 min ago",
    title: "Joined Project",
    description: "Assigned to Employee Mobile App project.",
    icon: FolderOpen,
    color: "text-[#73D29F]",
  },
  {
    time: "1 hour ago",
    title: "Mentioned Teammate",
    description: "Mentioned Michael Brown in task discussion.",
    icon: Users,
    color: "text-[#E6BE72]",
  },
  {
    time: "Yesterday",
    title: "Notification Read",
    description: "Reviewed manager announcement.",
    icon: Bell,
    color: "text-[#8ABEF5]",
  },
  {
    time: "Yesterday",
    title: "Logged In",
    description: "Started daily work session.",
    icon: LogIn,
    color: "text-[#73D29F]",
  },
];

export default function PeopleActivity({ person }: Props) {
  return (
    <div className="space-y-6">
      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <h2 className="font-heading text-[22px] text-[#F5F3EF]">
          Employee Activity
        </h2>

        <p className="mt-2 text-[13px] text-[#7B766F] font-sans">
          Collaboration, communication and general workspace activity outside
          the task execution timeline.
        </p>
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] overflow-hidden">
        {activities.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="px-6 py-5 border-b last:border-b-0 border-[#2A2A27] hover:bg-[#232320] transition-all"
            >
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-[#262624] border border-[#343431] flex items-center justify-center">
                  <Icon size={18} className={item.color} />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
                      {item.title}
                    </h3>

                    <span className="font-mono text-[12px] text-[#807B74]">
                      {item.time}
                    </span>
                  </div>

                  <p className="mt-2 text-[13px] leading-6 text-[#8D8881]">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-[20px] border border-[#2F2F2C] bg-[#1F1F1D] p-5 flex items-center gap-3">
        <CheckCircle2 className="text-[#73D29F]" size={20} />
        <p className="text-[13px] text-[#B8B2AB]">
          Activity is retained as an audit trail and can later be powered by
          your TaskEvent and notification systems.
        </p>
      </div>
    </div>
  );
}
