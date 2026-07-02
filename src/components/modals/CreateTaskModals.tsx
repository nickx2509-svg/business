"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Search,
  X,
  User,
  Users,
  FolderKanban,
  Check,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useCreateTask } from "../../hook/useCreateTask";
import { useSearchProjects } from "../../hook/search/useSearchProjects";
import { useSearchTeams } from "../../hook/search/useSearchTeams";
import { useSearchUsers } from "../../hook/search/useSearchUsers";

type Props = { open: boolean; onClose: () => void };
type TaskType = "PERSONAL" | "TEAM" | "PROJECT";
type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

const TASK_TYPES = [
  { label: "Personal", value: "PERSONAL" as TaskType, icon: User },
  { label: "Team", value: "TEAM" as TaskType, icon: Users },
  { label: "Project", value: "PROJECT" as TaskType, icon: FolderKanban },
];

const PRIORITIES: { label: string; value: Priority; color: string }[] = [
  { label: "Low", value: "LOW", color: "#52C48A" },
  { label: "Medium", value: "MEDIUM", color: "#E8A030" },
  { label: "High", value: "HIGH", color: "#E86060" },
  { label: "Urgent", value: "URGENT", color: "#9B80E8" },
];

/* ── tiny label ── */
function Label({ text }: { text: string }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#504E4A] mb-2">
      {text}
    </p>
  );
}

/* ── search box with dropdown suggestions ── */
function SearchField({
  label,
  placeholder,
  query,
  setQuery,
  results,
  onSelect,
  displayKey,
}: {
  label: string;
  placeholder: string;
  query: string;
  setQuery: (v: string) => void;
  results: any[];
  onSelect: (item: any) => void;
  displayKey: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  /* close on outside click */
  useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative">
      <Label text={label} />
      <div className="h-[42px] rounded-[10px] bg-[#252522] border border-[#363632] px-3 flex items-center gap-2 focus-within:border-[#6B6560]">
        <Search size={14} className="text-[#504E4A] flex-shrink-0" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => query.trim() && setOpen(true)}
          placeholder={placeholder}
          className="bg-transparent outline-none text-[13px] text-[#F5F3EF] placeholder:text-[#504E4A] w-full"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
          >
            <X size={12} className="text-[#504E4A] hover:text-[#F5F3EF]" />
          </button>
        )}
      </div>

      {/* suggestions dropdown */}
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute top-[50px] left-0 right-0 z-[100] rounded-[10px] border border-[#363632] bg-[#252522] shadow-[0px_12px_32px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            {results.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  setOpen(false);
                }}
                className="w-full h-[38px] px-4 flex items-center justify-between text-[13px] text-[#C2BDB6] hover:bg-[#2E2E2B] hover:text-[#F5F3EF] transition-colors"
              >
                <span>{item[displayKey]}</span>
                <Check
                  size={12}
                  className="text-[#52C48A] opacity-0 group-hover:opacity-100"
                />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* no results */}
      {open && query.trim() && results.length === 0 && (
        <div className="absolute top-[50px] left-0 right-0 z-[100] rounded-[10px] border border-[#363632] bg-[#252522] px-4 py-3">
          <p className="text-[12px] text-[#504E4A]">No results found</p>
        </div>
      )}
    </div>
  );
}

/* ── main modal ── */
export default function CreateTaskModal({ open, onClose }: Props) {
  const { createTask, loading, error } = useCreateTask();

  const [taskType, setTaskType] = useState<TaskType>("PERSONAL");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [proofRequired, setProofRequired] = useState(false);

  /* search states */
  const [projectQuery, setProjectQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const { projects } = useSearchProjects(projectQuery);

  const [teamQuery, setTeamQuery] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const { teams } = useSearchTeams(teamQuery);

  const [userQuery, setUserQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const { users } = useSearchUsers(userQuery);

  function resetForm() {
    setTaskType("PERSONAL");
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
    setDeadline("");
    setProofRequired(false);
    setProjectQuery("");
    setSelectedProject(null);
    setTeamQuery("");
    setSelectedTeam(null);
    setUserQuery("");
    setSelectedUser(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await createTask({
      title,
      description,
      taskType,
      priority,
      deadline,
      proofRequired,
      assignedToUserId: selectedUser?._id || null,
      assignedToTeamId: selectedTeam?._id || null,
      projectId: selectedProject?._id || null,
    });
    resetForm();
    onClose();
  }

  if (!open) return null;

  return (
    <AnimatePresence>
      <>
        {/* backdrop */}
        <motion.div
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-[4px] z-[9998]"
        />

        {/* modal */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[9999] w-[560px] rounded-[20px] border border-[#2E2E2B] bg-[#1E1E1C] shadow-[0px_40px_100px_rgba(0,0,0,0.7)] overflow-hidden"
        >
          {/* ── header ── */}
          <div className="flex items-center justify-between px-6 h-[56px] border-b border-[#282826]">
            <h2 className="font-heading text-[16px] font-semibold text-[#F5F3EF]">
              Create Task
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="w-[30px] h-[30px] rounded-lg bg-[#252522] border border-[#363632] flex items-center justify-center hover:bg-[#2E2E2B] transition-colors"
            >
              <X size={14} className="text-[#7A756E]" />
            </button>
          </div>

          {/* ── form ── */}
          <form onSubmit={handleSubmit}>
            <div className="px-6 py-5 flex flex-col gap-5 max-h-[72vh] overflow-y-auto">
              {/* TASK TYPE */}
              <div>
                <Label text="Task Type" />
                <div className="flex gap-2">
                  {TASK_TYPES.map(({ label, value, icon: Icon }) => {
                    const active = taskType === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setTaskType(value)}
                        className={`flex-1 h-[38px] rounded-[9px] border flex items-center justify-center gap-1.5 text-[12px] font-medium transition-all
                          ${
                            active
                              ? "bg-[#2A2A27] border-[#484844] text-[#F5F3EF]"
                              : "bg-transparent border-[#2E2E2B] text-[#6B6560] hover:border-[#3A3A37] hover:text-[#A8A29E]"
                          }`}
                      >
                        <Icon size={13} />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TITLE */}
              <div>
                <Label text="Task Title *" />
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  className="w-full h-[42px] rounded-[10px] bg-[#252522] border border-[#363632] px-3 text-[13px] text-[#F5F3EF] placeholder:text-[#504E4A] outline-none focus:border-[#6B6560] transition-colors"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Label text="Description" />
                  <span className="text-[10px] text-[#3A3A37] bg-[#252522] px-1.5 py-0.5 rounded mb-2">
                    Optional
                  </span>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Add context about this task..."
                  className="w-full rounded-[10px] bg-[#252522] border border-[#363632] p-3 text-[13px] text-[#F5F3EF] placeholder:text-[#504E4A] outline-none resize-none focus:border-[#6B6560] transition-colors leading-relaxed"
                />
              </div>

              {/* PROJECT search — only when PROJECT type */}
              {taskType === "PROJECT" && (
                <SearchField
                  label="Project"
                  placeholder="Search projects..."
                  query={projectQuery}
                  setQuery={(v) => {
                    setProjectQuery(v);
                    setSelectedProject(null);
                  }}
                  results={projects}
                  onSelect={(p) => {
                    setSelectedProject(p);
                    setProjectQuery(p.title);
                  }}
                  displayKey="title"
                />
              )}

              {/* TEAM search — TEAM or PROJECT */}
              {(taskType === "TEAM" || taskType === "PROJECT") && (
                <SearchField
                  label="Team"
                  placeholder="Search teams..."
                  query={teamQuery}
                  setQuery={(v) => {
                    setTeamQuery(v);
                    setSelectedTeam(null);
                  }}
                  results={teams}
                  onSelect={(t) => {
                    setSelectedTeam(t);
                    setTeamQuery(t.name);
                  }}
                  displayKey="name"
                />
              )}

              {/* USER search — always shown */}
              <SearchField
                label="Assign To"
                placeholder="Search people..."
                query={userQuery}
                setQuery={(v) => {
                  setUserQuery(v);
                  setSelectedUser(null);
                }}
                results={users}
                onSelect={(u) => {
                  setSelectedUser(u);
                  setUserQuery(u.name);
                }}
                displayKey="name"
              />

              {/* PRIORITY */}
              <div>
                <Label text="Priority" />
                <div className="flex gap-2">
                  {PRIORITIES.map(({ label, value, color }) => {
                    const active = priority === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setPriority(value)}
                        style={
                          active
                            ? {
                                borderColor: color,
                                color,
                                background: `${color}12`,
                              }
                            : {}
                        }
                        className={`flex-1 h-[36px] rounded-[9px] border text-[11px] font-semibold uppercase tracking-wider transition-all
                          ${!active ? "bg-transparent border-[#2E2E2B] text-[#6B6560] hover:border-[#3A3A37]" : ""}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DEADLINE */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Label text="Deadline" />
                  <span className="text-[10px] text-[#3A3A37] bg-[#252522] px-1.5 py-0.5 rounded mb-2">
                    Optional
                  </span>
                </div>
                <div className="h-[42px] rounded-[10px] bg-[#252522] border border-[#363632] px-3 flex items-center gap-2 focus-within:border-[#6B6560]">
                  <CalendarDays
                    size={14}
                    className="text-[#504E4A] flex-shrink-0"
                  />
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="bg-transparent text-[13px] text-[#F5F3EF] outline-none w-full"
                  />
                </div>
              </div>

              {/* PROOF REQUIRED */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <p className="text-[13px] font-medium text-[#C2BDB6]">
                    Proof Required
                  </p>
                  <p className="text-[11px] text-[#504E4A] mt-0.5">
                    Employee must submit evidence on completion
                  </p>
                </div>
                <div
                  onClick={() => setProofRequired(!proofRequired)}
                  className={`w-10 h-[22px] rounded-full cursor-pointer relative transition-colors duration-200 flex-shrink-0
                    ${proofRequired ? "bg-[#52C48A]" : "bg-[#363632]"}`}
                >
                  <div
                    className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow transition-all duration-200
                    ${proofRequired ? "left-[21px]" : "left-[3px]"}`}
                  />
                </div>
              </div>

              {/* error */}
              {error && <p className="text-[12px] text-[#E86060]">{error}</p>}
            </div>

            {/* ── footer ── */}
            <div className="flex justify-end items-center gap-2 px-6 h-[60px] border-t border-[#282826]">
              <button
                type="button"
                onClick={onClose}
                className="h-[36px] px-4 rounded-[9px] border border-[#2E2E2B] text-[12px] font-medium text-[#6B6560] hover:text-[#C2BDB6] hover:border-[#3A3A37] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-[36px] px-5 rounded-[9px] bg-[#2A2A27] border border-[#484844] text-[12px] font-medium text-[#F5F3EF] hover:bg-[#333330] disabled:opacity-40 transition-colors"
              >
                {loading ? "Creating..." : "Create Task"}
              </button>
            </div>
          </form>
        </motion.div>
      </>
    </AnimatePresence>
  );
}
