"use client";

import React, { useEffect, useState } from "react";
import {
  Settings,
  Users,
  Calendar,
  Bell,
  Shield,
  Archive,
  Trash2,
  Plus,
} from "lucide-react";
import ConnectTeamPanelManager from "../panel/ConnectTeamPanelManager";
import AddProjectMemberPanelManager from "../panel/AddProjectMemberPanelManager";
import { useProjectSettings } from "../../../../hook/manager/projects/useProjectSettings";
import { useUpdateProjectSetting } from "../../../../hook/manager/projects/useUpdateProjectSetting";
import { useManagerProjectTeams } from "../../../../hook/manager/projects/useManagerProjectTeams";
import { useManagerProjectMember } from "../../../../hook/manager/projects/useManagerProjectMember";
import DeleteProjectModal from "../../../task/DeleteProjectModal";
import { useManagerProjectActions } from "../../../../hook/manager/projects/useManagerProjectDelete";
import { useRouter } from "next/navigation";

type Props = {
  project: any;
};
function ProjectSettings({ project }: Props) {
  const router = useRouter();
  const [openConnectTeam, setOpenConnectTeam] = useState(false);
  const [memberPanelOpen, setMemberPanelOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priority, setPriority] = useState("");
  const [department, setDepartment] = useState("");
  const [budget, setBudget] = useState(0);
  const [tags, setTags] = useState("");
  const { project: settings } = useProjectSettings(project.id);
  const { updateProject } = useUpdateProjectSetting();

  useEffect(() => {
    if (!settings) return;

    setTitle(settings.title);

    setDescription(settings.description);

    setStartDate(settings.startDate?.slice(0, 10) || "");

    setEndDate(settings.endDate?.slice(0, 10) || "");

    setPriority(settings.priority);

    setDepartment(settings.department);

    setBudget(settings.budget);

    setTags(settings.tags?.join(", ") || "");
  }, [settings]);

  async function handleSave() {
    const success = await updateProject(project.id, {
      title,
      description,
      startDate,
      endDate,
      priority,
      department,
      budget,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    });

    if (!success) return;
  }

  const { teams, refetch: refetchTeams } = useManagerProjectTeams(project.id);

  const { members, refetch: refetchMembers } = useManagerProjectMember(
    project.id,
  );
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const { deleteProject } = useManagerProjectActions();
  const [loading, setLoading] = useState(false);
  async function handleDeleteProject() {
    setLoading(true);

    const success = await deleteProject(project.id);

    setLoading(false);

    if (!success) return;

    setDeleteModalOpen(false);

    router.push("/dashboard/all-projects");

    // redirect
  }
  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div
        className="
          rounded-[22px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-3">
          <Settings size={18} className="text-[#6DB2F8]" />

          <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
            Project Configuration
          </h3>
        </div>

        <p className="mt-2 text-[13px] text-[#77726B]">
          Configure ownership, teams, permissions and project behavior.
        </p>
      </div>

      {/* GENERAL */}

      <div
        className="
          rounded-[22px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <h3 className="text-[15px] font-semibold text-[#F5F3EF] mb-5">
          General Information
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="
        h-[44px]
        px-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
    "
          />

          <input
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Department"
            className="
        h-[44px]
        px-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
        placeholder:text-[#6D6962]
    "
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="
        col-span-2
        p-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
        resize-none
    "
          />

          <input
            type="number"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            placeholder="Budget"
            className="
        h-[44px]
        px-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
    "
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="
        h-[44px]
        px-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
    "
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Mobile, AI, Backend"
            className="
        col-span-2
        h-[44px]
        px-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
    "
          />
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          className="
        h-[44px]
        px-6
        rounded-[14px]
        bg-[#6DB2F8]
        text-[#111]
        font-medium
        hover:opacity-90
        transition-all
    "
        >
          Save Changes
        </button>
      </div>

      {/* OWNERSHIP */}

      <div
        className="
          rounded-[22px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Users size={16} className="text-[#52C48A]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Teams & Members
          </h3>
        </div>

        <div className="space-y-3">
          {teams.map((team: any) => (
            <div
              key={team._id}
              className="
                flex
                items-center
                justify-between

                rounded-[14px]

                bg-[#232320]

                border border-[#343431]

                p-4
            "
            >
              <div>
                <h4 className="text-[#F5F3EF]">{team.name}</h4>

                <p className="text-[12px] text-[#77726B] mt-1">
                  {team.memberCount} Members
                </p>
              </div>

              <button
                onClick={async () => {
                  const success = await disconnectTeam(project.id, team._id);

                  if (success) {
                    refetchTeams();
                  }
                }}
                className="text-[#E87B7B] text-[12px]"
              >
                Remove
              </button>
            </div>
          ))}

          <button
            onClick={() => setOpenConnectTeam(true)}
            className="
            h-[42px]
            px-5
            rounded-[14px]
            border border-[#343431]
            bg-[#232320]
            text-[#8ABEF5]
            flex items-center gap-2
        "
          >
            <Plus size={15} />
            Add Team
          </button>
        </div>

        <div className="mt-6 space-y-3">
          <h4 className="text-[13px] text-[#A39D95]">Direct Members</h4>

          {members.map((member: any) => (
            <div
              key={member._id}
              className="
                flex
                justify-between
                items-center

                rounded-[14px]

                bg-[#232320]

                border border-[#343431]

                p-4
            "
            >
              <div>
                <h4 className="text-[#F5F3EF]">{member.name}</h4>

                <p className="text-[12px] text-[#77726B] mt-1">
                  {member.email}
                </p>

                <p className="text-[12px] text-[#73D29F] mt-1">{member.role}</p>
              </div>

              <button
                onClick={async () => {
                  const success = await disconnectMember(
                    project.id,
                    member._id,
                  );

                  if (success) {
                    refetchMembers();
                  }
                }}
                className="text-[#E87B7B] text-[12px]"
              >
                Remove
              </button>
            </div>
          ))}

          <button
            onClick={() => setMemberPanelOpen(true)}
            className="
            h-[42px]
            px-5

            rounded-[14px]

            border border-[#343431]

            bg-[#232320]

            text-[#73D29F]

            flex items-center gap-2
        "
          >
            <Plus size={15} />
            Add Member
          </button>
        </div>
      </div>

      {/* TIMELINE */}

      <div
        className="
          rounded-[22px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Calendar size={16} className="text-[#E8A030]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">Timeline</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="
        h-[44px]
        px-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
    "
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="
        h-[44px]
        px-4
        rounded-[12px]
        border border-[#343431]
        bg-[#232320]
        text-[#F5F3EF]
    "
          />
        </div>
      </div>

      {/* NOTIFICATIONS */}

      <div
        className="
          rounded-[22px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Bell size={16} className="text-[#A78BFA]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Notifications
          </h3>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <span className="text-[#D3CEC7]">Deadline Alerts</span>

            <input type="checkbox" defaultChecked />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-[#D3CEC7]">Weekly Summary</span>

            <input type="checkbox" defaultChecked />
          </label>

          <label className="flex items-center justify-between">
            <span className="text-[#D3CEC7]">Team Activity Updates</span>

            <input type="checkbox" />
          </label>
        </div>
      </div>

      {/* PERMISSIONS */}

      <div
        className="
          rounded-[22px]

          border border-[#2A2A27]

          bg-[#1B1B19]

          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Shield size={16} className="text-[#6DB2F8]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Permissions
          </h3>
        </div>

        <div className="space-y-4 text-[13px]">
          <div className="flex justify-between">
            <span className="text-[#D3CEC7]">Create Tasks</span>

            <span className="text-[#8ABEF5]">Managers & Admins</span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#D3CEC7]">Upload Files</span>

            <span className="text-[#8ABEF5]">All Members</span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#D3CEC7]">Edit Project</span>

            <span className="text-[#8ABEF5]">Project Manager</span>
          </div>
        </div>
      </div>

      {/* DANGER ZONE */}

      <div
        className="
          rounded-[22px]

          border border-[rgba(232,96,96,0.20)]

          bg-[rgba(232,96,96,0.04)]

          p-6
        "
      >
        <h3 className="text-[15px] font-semibold text-[#E87B7B] mb-5">
          Danger Zone
        </h3>

        <div className="flex flex-wrap gap-3">
          <button
            className="
              h-[42px]

              px-5

              rounded-[14px]

              border border-[#4B3131]

              text-[#F0B85A]

              flex items-center gap-2
            "
          >
            <Archive size={15} />
            Archive Project
          </button>

          <button
            onClick={() => setDeleteModalOpen(true)}
            className="
              h-[42px]

              px-5

              rounded-[14px]

              border border-[#5A2E2E]

              text-[#E87B7B]

              flex items-center gap-2
            "
          >
            <Trash2 size={15} />
            Delete Project
          </button>
        </div>
      </div>
      <ConnectTeamPanelManager
        open={openConnectTeam}
        onClose={() => setOpenConnectTeam(false)}
        projectId={project.id}
      />
      <AddProjectMemberPanelManager
        open={memberPanelOpen}
        onClose={() => setMemberPanelOpen(false)}
        projectId={project.id}
      />
      <DeleteProjectModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onDelete={handleDeleteProject}
        loading={loading}
      />
    </div>
  );
}

export default ProjectSettings;
