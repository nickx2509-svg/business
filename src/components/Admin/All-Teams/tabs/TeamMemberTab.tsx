"use client";

import { Users, Crown, Activity, CheckCircle2, Plus } from "lucide-react";

import { useTeamTabMember } from "../../../../hook/useTeamTabMember";
import { useState } from "react";
import AddMemberPanel from "../AddMemberPanel";
import { useAvailableTeamMembers } from "../../../../hook/useAvailableTeamMembers";
import { useTeamMembers } from "../../../../hook/useTeamMembers";

type Props = {
  team: any;
};

function TeamMemberTab({ team }: Props) {
  const { employees, refetch: refetchEmployees } = useAvailableTeamMembers(
    team?._id || "",
  );
  const { members, stats, loading, refetch } = useTeamTabMember(
    team?._id || "",
  );
  const { addMember } = useTeamMembers(team?._id || "");
  const [open, setOpen] = useState(false);

  async function handleAddMember(userId: string) {
    await addMember(userId);

    await refetch();

    await refetchEmployees();

    setOpen(false);
  }

  function getStatusStyles(status: string) {
    switch (status) {
      case "IN_FOCUS":
        return {
          bg: "rgba(184,123,106,0.12)",

          border: "rgba(184,123,106,0.2)",

          text: "#D9A392",
        };

      case "BLOCKED":
        return {
          bg: "rgba(232,96,96,0.12)",

          border: "rgba(232,96,96,0.2)",

          text: "#F28B82",
        };

      default:
        return {
          bg: "rgba(82,196,138,0.12)",

          border: "rgba(82,196,138,0.2)",

          text: "#7EDBA8",
        };
    }
  }

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div
        className="
          h-[320px]

          flex items-center justify-center

          text-[#7D7871]
          text-[14px]
        "
      >
        Loading team members...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* TOP */}

      <div className="flex items-center justify-between">
        {/* LEFT */}

        <div>
          <h2
            className="
              text-[22px]
              font-semibold
              text-[#F5F3EF]
            "
          >
            Team Members
          </h2>

          <p className="text-[#7D7871] text-[13px] mt-2">
            Workforce execution and operational contributors.
          </p>
        </div>

        {/* BUTTON */}

        <button
          onClick={() => setOpen(true)}
          className="
            h-[46px]
            px-5

            rounded-[16px]

            bg-[#B87B6A]

            text-[#1F1F1D]
            text-[13px]
            font-semibold

            flex items-center gap-2

            hover:bg-[#C98A77]

            transition-all
          "
        >
          <Plus size={15} />
          Add Member
        </button>
      </div>

      {/* STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* TOTAL */}

        <div
          className="
            rounded-[22px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Total Members</p>

            <Users size={16} className="text-[#B87B6A]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.totalMembers || 0}
          </h3>
        </div>

        {/* ACTIVE */}

        <div
          className="
            rounded-[22px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Active Workers</p>

            <Activity size={16} className="text-[#7EDBA8]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.activeWorkers || 0}
          </h3>
        </div>

        {/* MANAGERS */}

        <div
          className="
            rounded-[22px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Managers</p>

            <Crown size={16} className="text-[#D6B48A]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.managers || 0}
          </h3>
        </div>

        {/* PRODUCTIVITY */}

        <div
          className="
            rounded-[22px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Avg Productivity</p>

            <CheckCircle2 size={16} className="text-[#B87B6A]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.avgProductivity || 0}%
          </h3>
        </div>
      </div>

      {/* MEMBERS LIST */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          overflow-hidden
        "
      >
        {/* HEADER */}

        <div
          className="
            h-[68px]

            px-6

            border-b border-[#2D2D2A]

            flex items-center justify-between
          "
        >
          <div>
            <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
              Workforce Directory
            </h3>

            <p className="text-[#7D7871] text-[12px] mt-1">
              Team execution members and live operations.
            </p>
          </div>
        </div>

        {/* EMPTY STATE */}

        {members.length === 0 && (
          <div
            className="
              h-[260px]

              flex flex-col items-center justify-center

              p-6
            "
          >
            <div
              className="
                w-[72px]
                h-[72px]

                rounded-full

                bg-[#2D2D2A]

                border border-[#343431]

                flex items-center justify-center
              "
            >
              <Users size={30} className="text-[#7D7871]" />
            </div>

            <h3 className="text-[#F5F3EF] text-[18px] font-semibold mt-6">
              No Members Yet
            </h3>

            <p className="text-[#7D7871] text-[13px] mt-2 text-center max-w-[320px]">
              Start building this team by adding workforce members and assigning
              operational responsibilities.
            </p>
          </div>
        )}

        {/* ROWS */}

        {members.length > 0 && (
          <div className="p-4 flex flex-col gap-3">
            {members.map((member: any) => {
              const status = getStatusStyles(member.status);

              return (
                <div
                  key={member._id}
                  className="
                      rounded-[22px]

                      border border-[#2F2F2C]

                      bg-[#252522]

                      px-5
                      py-4

                      hover:bg-[#2A2A27]

                      transition-all
                    "
                >
                  <div className="flex items-center justify-between">
                    {/* LEFT */}

                    <div className="flex items-center gap-4">
                      {/* AVATAR */}

                      <div
                        className="
                            w-[48px]
                            h-[48px]

                            rounded-full

                            bg-[#2F2F2C]

                            border border-[#3A3A36]

                            flex items-center justify-center

                            text-[#F5F3EF]
                            text-[14px]
                            font-semibold
                          "
                      >
                        {member?.name?.[0] || "U"}
                      </div>

                      {/* INFO */}

                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-[#F5F3EF] text-[15px] font-medium">
                            {member.name}
                          </h3>

                          <div
                            className="
                                h-[24px]

                                px-2

                                rounded-full

                                bg-[#2F2F2C]

                                border border-[#3A3A36]

                                flex items-center justify-center
                              "
                          >
                            <span className="text-[#B89B72] text-[10px] font-medium">
                              {member.role}
                            </span>
                          </div>
                        </div>

                        <p className="text-[#7D7871] text-[12px] mt-2">
                          {member.tasks} active tasks assigned
                        </p>
                      </div>
                    </div>

                    {/* RIGHT */}

                    <div className="flex items-center gap-5">
                      {/* PRODUCTIVITY */}

                      <div className="text-right">
                        <p className="text-[#7D7871] text-[11px]">
                          Productivity
                        </p>

                        <h4 className="text-[#F5F3EF] text-[15px] font-semibold mt-1">
                          {member.productivity}%
                        </h4>
                      </div>

                      {/* STATUS */}

                      <div
                        style={{
                          background: status.bg,

                          borderColor: status.border,
                        }}
                        className="
                            h-[32px]

                            px-3

                            rounded-full

                            border

                            flex items-center justify-center
                          "
                      >
                        <span
                          style={{
                            color: status.text,
                          }}
                          className="text-[11px] font-medium"
                        >
                          {member.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <AddMemberPanel
          open={open}
          onClose={() => setOpen(false)}
          teamId={team.id}
        />
      </div>
    </div>
  );
}

export default TeamMemberTab;
