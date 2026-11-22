
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Lock,
  Plus,
  Trash2,
  UserMinus,
  Upload,
  FileText,
  Download,
} from "lucide-react";

import StatusBadge from "../tasks/StatusBadge";
import { Avatar, SectionTitle } from "../team/teamUi";
import { useProject, projectApi } from "../../hook/projects/useProjects";
import type { ProjectStatus } from "../../hook/projects/useProjects";

type Tab = "overview" | "tasks" | "members" | "files";

type Props = {
  slug: string;
  projectId: string;
  userName: string;
  role: string | null | undefined;
};

const STATUSES: ProjectStatus[] = [
  "PLANNING",
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
];

const STATUS_LABEL: Record<ProjectStatus, string> = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

function dateLabel(value: string | null | undefined) {
  if (!value) return "Not set";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ProjectDetail({
  slug,
  projectId,
}: Props) {
  const { detail, loading, error, refresh } = useProject(projectId);

  const [tab, setTab] = useState<Tab>("overview");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [addingMilestone, setAddingMilestone] = useState(false);
  const [milestoneName, setMilestoneName] = useState("");
  const [milestoneDate, setMilestoneDate] = useState("");
  const [addingMember, setAddingMember] = useState(false);

  async function runAction(action: () => Promise<unknown>, success: string) {
    try {
      setBusy(true);
      setMessage("");

      await action();
      await refresh();

      setMessage(success);
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="page-width px-5 py-16 text-center text-sm text-fg-muted">
        Loading project...
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="page-width px-5 pt-4 md:px-6">
        <Link
          href={`/${slug}/projects`}
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg"
        >
          <ArrowLeft size={14} /> Projects
        </Link>

        <div className="rounded-xl border border-dashed border-line px-4 py-16 text-center">
          <p className="text-sm text-fg">
            {error || "Project not found"}
          </p>
          <p className="mt-1 text-[13px] text-fg-muted">
            It may have been archived, or you may not have access.
          </p>
          <button
            type="button"
            onClick={refresh}
            className="mt-4 rounded-lg border border-line-strong px-3 py-2 text-sm hover:bg-hover"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { project, numbers, milestones, members, available, tasks, files, can } =
    detail;

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "tasks", label: "Tasks", count: tasks.length },
    { id: "members", label: "Members", count: members.length },
    { id: "files", label: "Files", count: files.length },
  ];

  async function changeStatus(status: ProjectStatus) {
    await runAction(
      () => projectApi.update(projectId, { status }),
      "Project status updated."
    );
  }

  async function addMember(userId: string) {
    await runAction(
      () => projectApi.addMember(projectId, userId),
      "Member added."
    );
  }

  async function removeMember(userId: string) {
    await runAction(
      () => projectApi.removeMember(projectId, userId),
      "Member removed."
    );
  }

  async function addMilestone() {
    if (!milestoneName.trim()) return;

    await runAction(
      () =>
        projectApi.addMilestone(projectId, {
          name: milestoneName.trim(),
          ...(milestoneDate ? { dueAt: milestoneDate } : {}),
        }),
      "Milestone added."
    );

    setMilestoneName("");
    setMilestoneDate("");
    setAddingMilestone(false);
  }

  async function toggleMilestone(id: string, done: boolean) {
    await runAction(
      () => projectApi.setMilestone(projectId, id, { done: !done }),
      "Milestone updated."
    );
  }

  async function deleteMilestone(id: string) {
    await runAction(
      () => projectApi.removeMilestone(projectId, id),
      "Milestone deleted."
    );
  }

  async function uploadFile(file: File | undefined) {
    if (!file) return;

    await runAction(
      () => projectApi.upload(projectId, file),
      "File uploaded."
    );
  }

  async function deleteFile(fileId: string) {
    await runAction(
      () => projectApi.removeFile(projectId, fileId),
      "File deleted."
    );
  }

  async function archiveProject() {
    const confirmed = window.confirm(
      "Are you sure you want to archive this project?"
    );

    if (!confirmed) return;

    await runAction(
      () => projectApi.archive(projectId),
      "Project archived."
    );

    window.location.href = `/${slug}/projects`;
  }

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <Link
        href={`/${slug}/projects`}
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg"
      >
        <ArrowLeft size={14} /> Projects
      </Link>

      {/* Project header */}
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-lg font-semibold text-fg">
          {numbers.progress}%
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-fg-muted">
              {project.key}
            </span>

            <h1 className="text-[22px] font-semibold tracking-tight text-fg">
              {project.name}
            </h1>

            {project.visibility === "PRIVATE" && (
              <span className="flex items-center gap-1 text-xs text-fg-muted">
                <Lock size={12} /> Private
              </span>
            )}
          </div>

          <p className="mt-1 max-w-2xl text-[13.5px] leading-6 text-fg-secondary">
            {project.description || "No project description."}
          </p>

          <p className="mt-2 text-xs text-fg-muted">
            Owner: {project.ownerName || "Unknown"}
          </p>
        </div>

        {can.manage && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={project.status}
              disabled={busy}
              onChange={(e) =>
                changeStatus(e.target.value as ProjectStatus)
              }
              className="h-9 rounded-lg border border-line-strong bg-surface px-3 text-[13px] text-fg"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </div>
        )}

        {can.addTasks && (
          <Link
            href={`/${slug}/tasks?new=1&project=${projectId}`}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13px] font-medium text-app hover:opacity-90"
          >
            <Plus size={15} /> Add task
          </Link>
        )}
      </div>

      {message && (
        <p className="mt-4 rounded-lg border border-line bg-surface px-3 py-2 text-[13px] text-fg-secondary">
          {message}
        </p>
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Project sections"
        className="mt-6 flex gap-1 overflow-x-auto border-b border-line"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`-mb-px flex h-9 shrink-0 items-center gap-2 border-b-2 px-3 text-[13.5px] ${
              tab === item.id
                ? "border-fg text-fg"
                : "border-transparent text-fg-muted hover:text-fg"
            }`}
          >
            {item.label}
            {item.count !== undefined && (
              <span className="text-xs text-fg-muted">{item.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-6">
            {/* Statistics */}
            <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-line sm:grid-cols-4">
              {[
                { label: "Tasks done", value: `${numbers.done}/${numbers.total}` },
                { label: "To verify", value: numbers.review },
                { label: "Overdue", value: numbers.overdue },
                { label: "Progress", value: `${numbers.progress}%` },
              ].map((item) => (
                <div key={item.label} className="border-line px-4 py-3">
                  <dt className="text-xs text-fg-muted">{item.label}</dt>
                  <dd className="mt-1 text-xl font-semibold text-fg">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Work progress */}
            <section className="rounded-xl border border-line bg-surface p-4">
              <SectionTitle>Work done vs time elapsed</SectionTitle>

              {[
                { label: "Work done", value: numbers.progress },
                { label: "Time elapsed", value: numbers.schedule },
              ].map((item) => (
                <div key={item.label} className="mt-4">
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="text-fg-secondary">{item.label}</span>
                    <span className="text-fg">{item.value}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-active">
                    <div
                      className="h-full rounded-full bg-fg"
                      style={{
                        width: `${Math.min(100, Math.max(0, item.value))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}

              {numbers.reason && (
                <p className="mt-3 text-xs text-fg-muted">
                  {numbers.reason}
                </p>
              )}
            </section>

            {/* Milestones */}
            <section>
              <div className="flex items-center justify-between">
                <SectionTitle>Milestones</SectionTitle>

                {can.manage && (
                  <button
                    type="button"
                    onClick={() => setAddingMilestone((value) => !value)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-fg-secondary hover:bg-hover"
                  >
                    <Plus size={13} />
                    Add milestone
                  </button>
                )}
              </div>

              {addingMilestone && (
                <div className="mb-4 space-y-2 rounded-xl border border-line bg-surface p-3">
                  <input
                    value={milestoneName}
                    onChange={(e) => setMilestoneName(e.target.value)}
                    placeholder="Milestone name"
                    className="h-9 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-fg"
                  />

                  <input
                    type="date"
                    value={milestoneDate}
                    onChange={(e) => setMilestoneDate(e.target.value)}
                    className="h-9 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-fg"
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy || !milestoneName.trim()}
                      onClick={addMilestone}
                      className="rounded-lg bg-fg px-3 py-2 text-xs font-medium text-app disabled:opacity-50"
                    >
                      Save milestone
                    </button>

                    <button
                      type="button"
                      onClick={() => setAddingMilestone(false)}
                      className="rounded-lg px-3 py-2 text-xs text-fg-secondary hover:bg-hover"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {milestones.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-[13px] text-fg-muted">
                  No milestones yet.
                </p>
              ) : (
                <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
                  {milestones.map((milestone) => (
                    <li
                      key={milestone.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <button
                        type="button"
                        disabled={!can.manage || busy}
                        onClick={() =>
                          toggleMilestone(milestone.id, milestone.done)
                        }
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          milestone.done
                            ? "border-fg bg-fg text-app"
                            : "border-line-strong"
                        }`}
                      >
                        {milestone.done && <Check size={12} />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-[13.5px] ${
                            milestone.done
                              ? "text-fg-muted line-through"
                              : "text-fg"
                          }`}
                        >
                          {milestone.name}
                        </p>
                        <p className="mt-0.5 text-xs text-fg-muted">
                          Due: {dateLabel(milestone.dueAt)}
                        </p>
                      </div>

                      {can.manage && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => deleteMilestone(milestone.id)}
                          aria-label="Delete milestone"
                          className="rounded-lg p-2 text-fg-muted hover:bg-hover hover:text-danger"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Right side */}
          <aside className="space-y-6">
            <section>
              <SectionTitle>Project details</SectionTitle>
              <dl className="divide-y divide-line rounded-xl border border-line text-[13px]">
                <div className="flex px-3.5 py-3">
                  <dt className="w-20 text-fg-muted">Status</dt>
                  <dd className="text-fg">
                    {STATUS_LABEL[project.status]}
                  </dd>
                </div>

                <div className="flex px-3.5 py-3">
                  <dt className="w-20 text-fg-muted">Start</dt>
                  <dd className="text-fg">{dateLabel(project.startAt)}</dd>
                </div>

                <div className="flex px-3.5 py-3">
                  <dt className="w-20 text-fg-muted">Due</dt>
                  <dd className="text-fg">{dateLabel(project.dueAt)}</dd>
                </div>

                <div className="flex px-3.5 py-3">
                  <dt className="w-20 text-fg-muted">Visibility</dt>
                  <dd className="text-fg">{project.visibility}</dd>
                </div>
              </dl>
            </section>

            <section>
              <SectionTitle>Teams</SectionTitle>
              {project.teams.length === 0 ? (
                <p className="text-[13px] text-fg-muted">
                  No team attached.
                </p>
              ) : (
                <ul className="space-y-2">
                  {project.teams.map((team) => (
                    <li
                      key={team.id}
                      className="rounded-lg border border-line px-3 py-2 text-[13px] text-fg"
                    >
                      {team.name}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      )}

      {/* TASKS */}
      {tab === "tasks" && (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
          {tasks.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <p className="text-sm text-fg">No tasks in this project yet.</p>
              <p className="mt-1 text-[13px] text-fg-muted">
                Tasks added to this project will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr className="bg-inset/50 text-left text-xs text-fg-muted">
                    <th className="px-4 py-3 font-normal">Task</th>
                    <th className="px-3 py-3 font-normal">Assignee</th>
                    <th className="px-3 py-3 font-normal">Status</th>
                    <th className="px-3 py-3 font-normal">Due</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.map((task) => (
                    <tr
                      key={task.id}
                      className="border-t border-line hover:bg-hover"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/${slug}/tasks?task=${task.id}`}
                          className="flex items-center gap-2"
                        >
                          <span className="font-mono text-xs text-fg-muted">
                            {task.key}
                          </span>
                          <span className="font-medium text-fg">
                            {task.title}
                          </span>
                        </Link>
                      </td>

                      <td className="px-3 py-3 text-fg-secondary">
                        {task.assignee || "Unassigned"}
                      </td>

                      <td className="px-3 py-3">
                        <StatusBadge status={task.status} />
                      </td>

                      <td className="px-3 py-3 text-fg-secondary">
                        {dateLabel(task.dueAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-line px-4 py-3 text-xs text-fg-muted">
            Showing {tasks.length} tasks visible to you.
            {" "}
            <Link
              href={`/${slug}/tasks`}
              className="text-fg-secondary underline underline-offset-2"
            >
              Open all tasks
            </Link>
          </div>
        </div>
      )}

      {/* MEMBERS */}
      {tab === "members" && (
        <div className="mt-6 max-w-3xl">
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>People on this project</SectionTitle>

            {can.manage && (
              <button
                type="button"
                onClick={() => setAddingMember((value) => !value)}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-fg-secondary hover:bg-hover"
              >
                <Plus size={13} />
                {addingMember ? "Close" : "Add member"}
              </button>
            )}
          </div>

          {addingMember && can.manage && (
            <div className="mb-4 rounded-xl border border-line bg-surface p-2">
              {available.length === 0 ? (
                <p className="px-2 py-3 text-center text-xs text-fg-muted">
                  No available employees to add.
                </p>
              ) : (
                available.map((person) => (
                  <div
                    key={person.id}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-hover"
                  >
                    <Avatar name={person.name} size={30} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-fg">
                        {person.name}
                      </p>
                      <p className="text-xs text-fg-muted">
                        {person.jobTitle || "Employee"}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => addMember(person.id)}
                      className="rounded-lg border border-line-strong px-3 py-1.5 text-xs text-fg hover:bg-hover disabled:opacity-50"
                    >
                      Add
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center gap-3 px-4 py-3"
              >
                <Avatar name={member.name} size={32} />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-fg">
                    {member.name}
                    {member.isOwner && (
                      <span className="ml-2 rounded-md bg-active px-1.5 py-0.5 text-[10px] text-fg-secondary">
                        Owner
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {member.jobTitle || member.role}
                  </p>
                </div>

                {can.manage && !member.isOwner && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => removeMember(member.id)}
                    title="Remove member"
                    aria-label={`Remove ${member.name}`}
                    className="rounded-lg p-2 text-fg-muted hover:bg-hover hover:text-danger"
                  >
                    <UserMinus size={15} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* FILES */}
      {tab === "files" && (
        <div className="mt-6 max-w-3xl">
          <div className="mb-4 flex items-center justify-between">
            <SectionTitle>Project files</SectionTitle>

            {can.contribute && (
              <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-fg px-3 py-2 text-xs font-medium text-app hover:opacity-90">
                <Upload size={14} />
                Upload file
                <input
                  type="file"
                  className="hidden"
                  disabled={busy}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void uploadFile(file);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            )}
          </div>

          {files.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line px-4 py-14 text-center">
              <FileText className="mx-auto mb-2 text-fg-muted" size={24} />
              <p className="text-sm text-fg">No files uploaded yet.</p>
              <p className="mt-1 text-xs text-fg-muted">
                Project documents and attachments will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
              {files.map((file) => (
                <li
                  key={file.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <FileText size={19} className="shrink-0 text-fg-muted" />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-fg">
                      {file.name}
                    </p>
                    <p className="mt-0.5 text-xs text-fg-muted">
                      {file.by} · {fileSize(file.size)} · {dateLabel(file.at)}
                    </p>
                  </div>

                  <a
                    href={projectApi.fileUrl(projectId, file.id)}
                    className="rounded-lg p-2 text-fg-muted hover:bg-hover hover:text-fg"
                    title="Download file"
                    aria-label={`Download ${file.name}`}
                  >
                    <Download size={15} />
                  </a>

                  {file.canDelete && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteFile(file.id)}
                      className="rounded-lg p-2 text-fg-muted hover:bg-hover hover:text-danger"
                      title="Delete file"
                      aria-label={`Delete ${file.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-2 text-xs text-fg-muted">
            File access is checked by the server. Upload limits are enforced by the backend.
          </p>
        </div>
      )}

      {/* Archive */}
      {can.archive && (
        <div className="mt-12 border-t border-line pt-5">
          <button
            type="button"
            disabled={busy}
            onClick={archiveProject}
            className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] text-danger hover:bg-hover disabled:opacity-50"
          >
            <Trash2 size={14} />
            Archive project
          </button>
        </div>
      )}
    </div>
  );
}
