"use client";

import React from "react";
import {
  Users,
  UserPlus,
  UserMinus,
  Settings,
  Shield,
  Archive,
  Trash2,
  Pencil,
} from "lucide-react";
import { useTeamSettings } from "../../../../hook/manager/all-teams/useTeamSettings";
type Props = {
  teamId: any;
};
function ManagerTeamSetting({ teamId }: Props) {
  const { team, loading } = useTeamSettings(teamId);
  if (loading) {
    return <div>Loading...</div>;
  }
  return (
    <div className="space-y-5">
      {/* HEADER */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]

          p-6
        "
      >
        <p className="text-[11px] uppercase tracking-[0.08em] text-[#66625D]">
          Team Settings
        </p>

        <h2 className="mt-2 text-[26px] font-semibold text-[#F5F3EF]">
          Configuration & Access
        </h2>

        <p className="mt-2 text-[13px] text-[#77726B]">
          Manage team structure, permissions and operational settings.
        </p>
      </div>

      {/* TEAM INFO */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2 mb-6">
          <Settings size={18} className="text-[#8ABEF5]" />

          <h3 className="text-[#F5F3EF] font-medium">Team Information</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[12px] text-[#77726B] mb-2">
              Team Name
            </label>

            <input
              defaultValue={team?.name}
              className="
                w-full
                h-[44px]

                px-4

                rounded-[12px]

                bg-[#232320]
                border border-[#343431]

                text-[#F5F3EF]

                outline-none
              "
            />
          </div>

          <div>
            <label className="block text-[12px] text-[#77726B] mb-2">
              Description
            </label>

            <textarea
              rows={4}
              defaultValue={team?.description}
              className="
                w-full

                px-4
                py-3

                rounded-[12px]

                bg-[#232320]
                border border-[#343431]

                text-[#F5F3EF]

                outline-none
              "
            />
          </div>

          <button
            className="
              h-[42px]
              px-5

              rounded-[12px]

              bg-[rgba(109,178,248,0.12)]
              border border-[rgba(109,178,248,0.20)]

              text-[#8ABEF5]

              flex items-center gap-2
            "
          >
            <Pencil size={14} />
            Save Changes
          </button>
        </div>
      </div>

      {/* MEMBER ACTIONS */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2 mb-6">
          <Users size={18} className="text-[#73D29F]" />

          <h3 className="text-[#F5F3EF] font-medium">Member Management</h3>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            className="
              h-[42px]
              px-5

              rounded-[12px]

              bg-[rgba(82,196,138,0.12)]
              border border-[rgba(82,196,138,0.20)]

              text-[#73D29F]

              flex items-center gap-2
            "
          >
            <UserPlus size={14} />
            Add Member ({team?.memberCount})
          </button>

          <button
            className="
              h-[42px]
              px-5

              rounded-[12px]

              bg-[rgba(232,160,48,0.12)]
              border border-[rgba(232,160,48,0.20)]

              text-[#F0B85A]

              flex items-center gap-2
            "
          >
            <UserMinus size={14} />
            Remove Member
          </button>
        </div>
      </div>

      {/* PERMISSIONS */}

      <div
        className="
          rounded-[20px]
          border border-[#2A2A27]
          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2 mb-6">
          <Shield size={18} className="text-[#B996FF]" />

          <h3 className="text-[#F5F3EF] font-medium">Permissions</h3>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <span className="text-[#D6D1CA]">Allow Task Creation</span>

            <input
              type="checkbox"
              defaultChecked={team?.permissions.allowTaskCreation}
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-[#D6D1CA]">Allow File Uploads</span>

            <input
              type="checkbox"
              defaultChecked={team?.permissions.allowFileUpload}
            />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-[#D6D1CA]">Allow Member Invites</span>

            <input
              type="checkbox"
              defaultChecked={team?.permissions.allowMemberInvite}
            />
          </label>
        </div>
      </div>

      {/* DANGER ZONE */}

      <div
        className="
          rounded-[20px]

          border border-[rgba(232,96,96,0.18)]
          bg-[rgba(232,96,96,0.04)]

          p-6
        "
      >
        <h3 className="text-[#E87B7B] font-medium mb-5">Danger Zone</h3>

        <div className="flex flex-wrap gap-3">
          <button
            className="
              h-[42px]
              px-5

              rounded-[12px]

              border border-[#4A3B3B]

              text-[#F0B85A]

              flex items-center gap-2
            "
          >
            <Archive size={14} />
            Archive Team
          </button>

          <button
            className="
              h-[42px]
              px-5

              rounded-[12px]

              border border-[#5A3535]

              text-[#E87B7B]

              flex items-center gap-2
            "
          >
            <Trash2 size={14} />
            Delete Team
          </button>
        </div>
      </div>
    </div>
  );
}

export default ManagerTeamSetting;
