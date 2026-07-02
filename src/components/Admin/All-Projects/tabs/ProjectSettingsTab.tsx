"use client";

import {
  Users,
  ShieldCheck,
  Link2,
  Calendar,
  AlertTriangle,
  Archive,
  UserPlus,
  Network,
} from "lucide-react";
import { useProjectSettings } from "../../../../hook/projects/settings/useProjectSettings";
import { useState } from "react";
import AddProjectMemberPanel from "../panels/AddProjectMemberPanel";
import ConnectTeamPanel from "../panels/ConnectTeamPanel";

type Props = {
  projectId: any;
};

function ProjectSettingsTab({ projectId }: Props) {
  const [memberPanelOpen, setMemberPanelOpen] = useState(false);

  const [teamPanelOpen, setTeamPanelOpen] = useState(false);

  const { data, loading, error, refetch } = useProjectSettings(projectId);

  const project = data?.project;

  const connectedTeams = data?.connectedTeams || [];

  const directMembers = data?.directMembers || [];
  if (loading) {
    return (
      <div
        className="
        h-[400px]

        rounded-[30px]

        border border-[#343431]

        bg-[#1F1F1D]

        flex items-center justify-center
      "
      >
        <p className="text-[#A19B94]">Loading settings...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div
        className="
        h-[400px]

        rounded-[30px]

        border border-[rgba(232,96,96,0.2)]

        bg-[rgba(232,96,96,0.06)]

        flex items-center justify-center
      "
      >
        <p className="text-[#F28B82]">{error}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-6">
      {/* PROJECT CONFIG */}

      <div
        className="
          rounded-[30px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <h2
          className="
            text-[#F5F3EF]
            text-[20px]
            font-semibold
          "
        >
          Project Configuration
        </h2>

        <div className="grid grid-cols-2 gap-5 mt-6">
          {/* STATUS */}

          <div
            className="
              rounded-[22px]

              border border-[#343431]

              bg-[#252522]

              p-5
            "
          >
            <div className="flex items-center gap-3">
              <ShieldCheck size={18} className="text-[#AEB8FF]" />

              <h3 className="text-[#F5F3EF] text-[15px] font-medium">
                Project Status
              </h3>
            </div>

            <div
              className="
                mt-5

                h-[42px]

                rounded-[14px]

                border border-[rgba(124,141,255,0.22)]

                bg-[rgba(124,141,255,0.08)]

                px-4

                flex items-center
              "
            >
              <span className="text-[#AEB8FF] text-[13px] font-medium">
                {project?.status}
              </span>
            </div>
          </div>

          {/* DEADLINE */}

          <div
            className="
              rounded-[22px]

              border border-[#343431]

              bg-[#252522]

              p-5
            "
          >
            <div className="flex items-center gap-3">
              <Calendar size={18} className="text-[#F0B84A]" />

              <h3 className="text-[#F5F3EF] text-[15px] font-medium">
                Deadline
              </h3>
            </div>

            <div
              className="
                mt-5

                h-[42px]

                rounded-[14px]

                border border-[rgba(232,160,48,0.22)]

                bg-[rgba(232,160,48,0.08)]

                px-4

                flex items-center
              "
            >
              <span className="text-[#F0B84A] text-[13px] font-medium">
                {project?.endDate
                  ? new Date(project.endDate).toLocaleDateString()
                  : "No deadline"}{" "}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CONNECTED TEAMS */}

      <div
        className="
          rounded-[30px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <div className="flex items-center justify-between">
          {/* LEFT */}

          <div className="flex items-center gap-3">
            <Link2 size={18} className="text-[#7EDBA8]" />

            <h2
              className="
        text-[#F5F3EF]
        text-[20px]
        font-semibold
      "
            >
              Connected Teams
            </h2>
          </div>

          {/* BUTTON */}

          <button
            onClick={() => setTeamPanelOpen(true)}
            className="
      h-[40px]

      px-4

      rounded-[14px]

      border border-[rgba(82,196,138,0.24)]

      bg-[rgba(82,196,138,0.08)]

      text-[#7EDBA8]
      text-[13px]
      font-medium

      hover:bg-[rgba(82,196,138,0.14)]

      transition-all
    "
          >
            + Connect Team
          </button>
        </div>

        {connectedTeams.length === 0 ? (
          <div
            className="
      mt-6

      rounded-[22px]

      border border-dashed border-[rgba(82,196,138,0.16)]

      bg-[rgba(82,196,138,0.04)]

      p-10

      flex flex-col items-center justify-center
      text-center
    "
          >
            <Network size={42} strokeWidth={1.5} className="text-[#7EDBA8]" />

            <h3 className="mt-4 text-[#F5F3EF] text-[16px] font-medium">
              No Teams Connected
            </h3>

            <p className="mt-2 text-[#8E8B85] text-[13px] max-w-[420px] leading-relaxed">
              Connect a team to streamline ownership, collaboration, and project
              execution across departments.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 mt-6">
            {connectedTeams.map((team: any) => (
              <div
                key={team._id}
                className="
          h-[40px]

          px-4

          rounded-[14px]

          border border-[rgba(82,196,138,0.22)]

          bg-[rgba(82,196,138,0.08)]

          flex items-center justify-center
        "
              >
                <span className="text-[#7EDBA8] text-[13px] font-medium">
                  {team.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DIRECT MEMBERS */}

      <div
        className="
          rounded-[30px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <div className="flex items-center justify-between">
          {/* LEFT */}

          <div className="flex items-center gap-3">
            <Users size={18} className="text-[#6DB2F8]" />

            <h2
              className="
        text-[#F5F3EF]
        text-[20px]
        font-semibold
      "
            >
              Direct Members
            </h2>
          </div>

          {/* BUTTON */}

          <button
            onClick={() => setMemberPanelOpen(true)}
            className="
      h-[40px]

      px-4

      rounded-[14px]

      border border-[rgba(107,178,248,0.24)]

      bg-[rgba(107,178,248,0.08)]

      text-[#6DB2F8]
      text-[13px]
      font-medium

      hover:bg-[rgba(107,178,248,0.14)]

      transition-all
    "
          >
            + Add Member
          </button>
        </div>

        {directMembers.length === 0 ? (
          <div
            className="
      mt-6

      rounded-[22px]

      border border-dashed border-[rgba(107,178,248,0.16)]

      bg-[rgba(107,178,248,0.04)]

      p-10

      flex flex-col items-center justify-center
      text-center
    "
          >
            <UserPlus size={42} strokeWidth={1.5} className="text-[#6DB2F8]" />

            <h3 className="mt-4 text-[#F5F3EF] text-[16px] font-medium">
              No Direct Members Assigned
            </h3>

            <p className="mt-2 text-[#8E8B85] text-[13px] max-w-[420px] leading-relaxed">
              Add individual contributors directly to this project when they are
              not assigned through a connected team.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 mt-6">
            {directMembers.map((member: any) => (
              <div
                key={member._id}
                className="
          h-[40px]

          px-4

          rounded-[14px]

          border border-[rgba(107,178,248,0.22)]

          bg-[rgba(107,178,248,0.08)]

          flex items-center justify-center
        "
              >
                <span className="text-[#6DB2F8] text-[13px] font-medium">
                  {member.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DANGER ZONE */}

      <div
        className="
          rounded-[30px]

          border border-[rgba(232,96,96,0.18)]

          bg-[rgba(232,96,96,0.05)]

          p-6
        "
      >
        <div className="flex items-center gap-3">
          <AlertTriangle size={18} className="text-[#F28B82]" />

          <h2
            className="
              text-[#F5F3EF]
              text-[20px]
              font-semibold
            "
          >
            Danger Zone
          </h2>
        </div>

        <div className="mt-6 flex items-center gap-4">
          {/* PAUSE */}

          <button
            className="
              h-[44px]

              px-5

              rounded-[16px]

              border border-[rgba(232,160,48,0.24)]

              bg-[rgba(232,160,48,0.08)]

              text-[#F0B84A]
              text-[13px]
              font-medium

              hover:bg-[rgba(232,160,48,0.14)]

              transition-all
            "
          >
            Pause Project
          </button>

          {/* ARCHIVE */}

          <button
            className="
              h-[44px]

              px-5

              rounded-[16px]

              border border-[rgba(232,96,96,0.24)]

              bg-[rgba(232,96,96,0.08)]

              text-[#F28B82]
              text-[13px]
              font-medium

              hover:bg-[rgba(232,96,96,0.14)]

              transition-all

              flex items-center gap-2
            "
          >
            <Archive size={14} />
            Archive Project
          </button>
        </div>
      </div>
      <AddProjectMemberPanel
        open={memberPanelOpen}
        onClose={() => setMemberPanelOpen(false)}
        projectId={projectId}
        refetch={refetch}
      />

      <ConnectTeamPanel
        open={teamPanelOpen}
        onClose={() => setTeamPanelOpen(false)}
        projectId={projectId}
        refetch={refetch}
      />
    </div>
  );
}

export default ProjectSettingsTab;
