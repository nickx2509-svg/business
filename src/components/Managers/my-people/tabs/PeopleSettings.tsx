// PeopleSettings.tsx
"use client";

import React from "react";
import {
  Shield,
  Bell,
  Users,
  Briefcase,
  UserCog,
  Trash2,
  Save,
  ArrowRightLeft,
  Power,
} from "lucide-react";

export default function PeopleSettings() {
  const settings = [
    {
      icon: <Users size={18} className="text-[#8ABEF5]" />,
      title: "Team Assignment",
      value: "Engineering",
      action: "Change Team",
    },
    {
      icon: <Briefcase size={18} className="text-[#73D29F]" />,
      title: "Manager",
      value: "Emma Wilson",
      action: "Change Manager",
    },
    {
      icon: <Shield size={18} className="text-[#E6BE72]" />,
      title: "Role",
      value: "Senior Frontend Engineer",
      action: "Update Role",
    },
    {
      icon: <Bell size={18} className="text-[#B9B2AA]" />,
      title: "Notifications",
      value: "Enabled",
      action: "Configure",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <h2 className="font-heading text-[22px] text-[#F5F3EF]">
          Employee Settings
        </h2>
        <p className="mt-2 text-[13px] text-[#7B766F] font-sans">
          Manage employee configuration, permissions and administrative actions.
        </p>
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] overflow-hidden">
        {settings.map((item, index) => (
          <div
            key={index}
            className="px-6 py-5 border-b last:border-b-0 border-[#2A2A27] hover:bg-[#232320] transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-[12px] bg-[#262624] border border-[#343431] flex items-center justify-center">
                {item.icon}
              </div>

              <div>
                <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13px] text-[#8D8881]">{item.value}</p>
              </div>
            </div>

            <button className="h-[38px] px-4 rounded-[10px] border border-[#343431] bg-[#262624] hover:bg-[#30302D] text-[#B8B2AB] text-[13px] transition-all">
              {item.action}
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <h3 className="font-heading text-[18px] text-[#F5F3EF] mb-5">
          Administrative Actions
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <Action
            icon={<UserCog size={17} />}
            title="Edit Employee"
            desc="Update employee profile information."
          />

          <Action
            icon={<ArrowRightLeft size={17} />}
            title="Transfer Employee"
            desc="Move employee to another team or manager."
          />

          <Action
            icon={<Power size={17} />}
            title="Deactivate Account"
            desc="Temporarily disable employee access."
          />

          <Action
            icon={<Trash2 size={17} />}
            title="Remove Employee"
            desc="Permanently remove employee from workspace."
            danger
          />
        </div>

        <div className="mt-6 flex justify-end">
          <button className="h-[44px] px-5 rounded-[14px] border border-[rgba(109,178,248,.18)] bg-[rgba(109,178,248,.10)] text-[#8ABEF5] flex items-center gap-2 hover:bg-[rgba(109,178,248,.14)] transition-all">
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function Action({
  icon,
  title,
  desc,
  danger = false,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  danger?: boolean;
}) {
  return (
    <button
      className={`text-left rounded-[18px] border p-5 transition-all ${
        danger
          ? "border-[rgba(232,123,123,.18)] hover:bg-[rgba(232,123,123,.05)]"
          : "border-[#343431] hover:bg-[#232320]"
      }`}
    >
      <div className={`mb-4 ${danger ? "text-[#E87B7B]" : "text-[#8ABEF5]"}`}>
        {icon}
      </div>
      <h4 className="font-semibold text-[#F5F3EF]">{title}</h4>
      <p className="mt-2 text-[13px] leading-6 text-[#8D8881]">{desc}</p>
    </button>
  );
}
