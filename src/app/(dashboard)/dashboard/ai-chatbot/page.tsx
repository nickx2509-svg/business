"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Sparkles,
  ArrowUp,
  Paperclip,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────
   This component is the CHAT PANEL ONLY.
   Chat history, search, rename/delete now live in the main
   app Sidebar.tsx (route: /ai-chatbot). This component sits
   next to it and fills the remaining screen — no internal
   sidebar, no cut, full height/width.
───────────────────────────────────────────────────────── */

type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";

type TaskStatus =
  | "QUEUED"
  | "COMMITTED"
  | "IN_FOCUS"
  | "PAUSED"
  | "PROOF_SUBMITTED"
  | "BLOCKED"
  | "REJECTED"
  | "VERIFIED"
  | "CLOSED";

interface TaskRef {
  id: string;
  title: string;
  status: TaskStatus;
}

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  time: string;
  taskRefs?: TaskRef[];
}

interface Props {
  role?: Role;
  userName?: string;
}

/* ─────────────────────────────────────────────────────────
   Monochrome surface tokens — default app background is
   #201E1D everywhere, no per-role accent color anymore.
   The only color left in this file is functional: task
   status chips (blocked/verified/etc), same system as the
   Department page.
───────────────────────────────────────────────────────── */

const SURFACE = "#201E1D";
const SURFACE_RAISED = "#262422";
const BORDER = "#332F2C";
const BORDER_SOFT = "#2C2C2B";
const TEXT = "#EDEBE6";
const TEXT_MUTED = "#9C988F";
const TEXT_DIM = "#5F5B54";

const ROLE_COPY: Record<
  Role,
  { label: string; subtitle: string; prompts: string[] }
> = {
  ADMIN: {
    label: "Admin",
    subtitle: "Ask about any department, team, or company-wide metric.",
    prompts: [
      "Summarize department health across the company",
      "Which teams have the most blocked tasks this week?",
      "Draft a headcount update for the leadership review",
      "Compare productivity: Engineering vs Sales",
    ],
  },
  MANAGER: {
    label: "Manager",
    subtitle: "Ask about your team's tasks, proofs, or workload.",
    prompts: [
      "What's blocking my team's tasks right now?",
      "Summarize proof submissions from this week",
      "Draft feedback for a rejected task",
      "Who on my team is closest to overload?",
    ],
  },
  EMPLOYEE: {
    label: "Employee",
    subtitle: "Ask about your tasks, deadlines, or proof submissions.",
    prompts: [
      "What tasks are due today?",
      "Help me write a proof note for this task",
      "Summarize what I completed this week",
      "What's queued next for me?",
    ],
  },
};

const TASK_STATUS_STYLE: Record<TaskStatus, { color: string; label: string }> =
  {
    QUEUED: { color: "#8A8780", label: "Queued" },
    COMMITTED: { color: "#8A8780", label: "Committed" },
    IN_FOCUS: { color: "#9EC4F2", label: "In Focus" },
    PAUSED: { color: "#D3A566", label: "Paused" },
    PROOF_SUBMITTED: { color: "#D3A566", label: "Proof Submitted" },
    BLOCKED: { color: "#C97B76", label: "Blocked" },
    REJECTED: { color: "#C97B76", label: "Rejected" },
    VERIFIED: { color: "#6FA383", label: "Verified" },
    CLOSED: { color: "#56534D", label: "Closed" },
  };

function seedMessages(role: Role): ChatMessage[] {
  if (role === "ADMIN") {
    return [
      {
        id: "m1",
        sender: "user",
        content: "Summarize department health across the company.",
        time: "9:41 AM",
      },
      {
        id: "m2",
        sender: "assistant",
        content:
          "Engineering is healthiest at 95%, driven by strong on-time delivery. QA Engineering dropped 6 points this quarter — it correlates with a rising blocked-task count. I'd recommend reviewing QA's blocked items first, they're the fastest-moving risk right now.",
        time: "9:41 AM",
        taskRefs: [
          { id: "TASK-142", title: "API rate limit fix", status: "BLOCKED" },
          { id: "TASK-098", title: "Auth session refresh", status: "VERIFIED" },
        ],
      },
    ];
  }
  if (role === "MANAGER") {
    return [
      {
        id: "m1",
        sender: "user",
        content: "What's blocking my team's tasks right now?",
        time: "10:02 AM",
      },
      {
        id: "m2",
        sender: "assistant",
        content:
          "Your team has 3 blocked tasks, all waiting on the design handoff for the Billing Platform. Two proofs are also sitting in review for over 24 hours — worth clearing those today.",
        time: "10:02 AM",
        taskRefs: [
          { id: "TASK-211", title: "Billing UI redesign", status: "BLOCKED" },
          {
            id: "TASK-207",
            title: "Invoice PDF export",
            status: "PROOF_SUBMITTED",
          },
        ],
      },
    ];
  }
  return [];
}

function fakeAssistantReply(role: Role, message: string): string {
  const trimmed = message.trim();
  const pool: Record<Role, string[]> = {
    ADMIN: [
      "Looking at company-wide data now. Most departments are tracking close to target — I'll flag anything slipping below 85% completion.",
      "Here's the leadership-level view: three departments are on pace, one is under review for a resourcing gap.",
      "I've pulled the relevant company metrics. Overall productivity is steady this week, no new critical risks beyond the ones already flagged.",
    ],
    MANAGER: [
      "Checking your team's board now. Most tasks are progressing normally — I'll call out anything blocked or overdue.",
      "Here's what I see for your team: workload is fairly balanced, with one member close to capacity.",
      "Your team's proof queue is in decent shape. Two items are waiting on your review.",
    ],
    EMPLOYEE: [
      "Here's a look at your current tasks — nothing overdue yet, but one is due by end of day.",
      "You're on track this week. Want help drafting a proof note for your next submission?",
      "Your queue looks manageable — 2 committed, 1 in focus.",
    ],
  };
  const options = pool[role];
  return options[trimmed.length % options.length];
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

/* ─────────────────────────────────────────────────────────
   SMALL PRIMITIVES
───────────────────────────────────────────────────────── */

function TaskChip({ task }: { task: TaskRef }) {
  const style = TASK_STATUS_STYLE[task.status];
  return (
    <div
      className="flex items-center gap-2 px-2.5 h-[26px] rounded-[7px] shrink-0"
      style={{
        background: `${style.color}14`,
        border: `1px solid ${style.color}35`,
      }}
    >
      <span
        className="w-[5px] h-[5px] rounded-full shrink-0"
        style={{ background: style.color }}
      />
      <span
        className="text-[11px] font-medium truncate max-w-[150px]"
        style={{ color: TEXT_MUTED }}
      >
        {task.title}
      </span>
      <span
        className="text-[10px] font-semibold shrink-0"
        style={{ color: style.color }}
      >
        {style.label}
      </span>
    </div>
  );
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1 h-[20px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-[6px] h-[6px] rounded-full animate-pulse"
          style={{ background: TEXT_DIM, animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────── */

function AiChat({ role = "ADMIN", userName = "Naman" }: Props) {
  const copy = ROLE_COPY[role];

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    seedMessages(role),
  );
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isThinking]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 260) + "px";
  }, [input]);

  function handleSend() {
    const text = input.trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      content: text,
      time: new Date().toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    window.setTimeout(() => {
      const reply: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: "assistant",
        content: fakeAssistantReply(role, text),
        time: new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, reply]);
      setIsThinking(false);
    }, 1100);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div
      className="flex flex-col h-screen w-full overflow-hidden"
      style={{ background: SURFACE, color: TEXT }}
    >
      {/* top bar */}
      <div
        className="h-16 shrink-0 flex items-center justify-between px-8"
        style={{ borderBottom: `1px solid ${BORDER_SOFT}` }}
      >
        <p className="text-[13.5px] truncate" style={{ color: TEXT_MUTED }}>
          {isEmpty ? "New chat" : messages[0]?.content.slice(0, 48)}
        </p>

        <div
          className="flex items-center gap-1.5 px-3 h-[27px] rounded-full shrink-0"
          style={{
            background: SURFACE_RAISED,
            border: `1px solid ${BORDER_SOFT}`,
          }}
        >
          <span
            className="text-[11px] font-medium tracking-wide"
            style={{ color: TEXT_MUTED }}
          >
            {copy.label} workspace
          </span>
        </div>
      </div>

      {/* messages / empty state */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="mx-auto w-full max-w-[860px] px-6 py-10 flex flex-col gap-7 min-h-full">
          {isEmpty && (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-10">
              <Image
                src="/Logo.svg"
                alt="Argus"
                width={38}
                height={38}
                className="opacity-90"
              />

              <div>
                <h1
                  className="text-[32px] sm:text-[36px] font-semibold tracking-[-0.015em]"
                  style={{ color: TEXT }}
                >
                  {getGreeting()}, {userName}
                </h1>
                <p className="text-[14.5px] mt-3" style={{ color: TEXT_MUTED }}>
                  {copy.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-[600px] mt-2">
                {copy.prompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => setInput(p)}
                    className="text-left px-4 py-3.5 rounded-[14px] transition-colors duration-150"
                    style={{
                      background: SURFACE_RAISED,
                      border: `1px solid ${BORDER_SOFT}`,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.borderColor = BORDER)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.borderColor = BORDER_SOFT)
                    }
                  >
                    <span
                      className="text-[12.5px] leading-snug"
                      style={{ color: TEXT_MUTED }}
                    >
                      {p}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) =>
            msg.sender === "user" ? (
              <div key={msg.id} className="flex justify-end">
                <div
                  className="max-w-[72%] px-4 py-3 rounded-[18px] rounded-br-[6px]"
                  style={{
                    background: SURFACE_RAISED,
                    border: `1px solid ${BORDER_SOFT}`,
                  }}
                >
                  <p
                    className="text-[14px] leading-relaxed whitespace-pre-wrap"
                    style={{ color: TEXT }}
                  >
                    {msg.content}
                  </p>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-3 group/msg">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    background: SURFACE_RAISED,
                    border: `1px solid ${BORDER_SOFT}`,
                  }}
                >
                  <Sparkles size={13} style={{ color: TEXT_MUTED }} />
                </div>
                <div className="flex-1 min-w-0 max-w-[calc(100%-40px)]">
                  <p
                    className="text-[14px] leading-relaxed whitespace-pre-wrap"
                    style={{ color: TEXT_MUTED }}
                  >
                    {msg.content}
                  </p>

                  {msg.taskRefs && msg.taskRefs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {msg.taskRefs.map((t) => (
                        <TaskChip key={t.id} task={t} />
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-1 mt-2.5 opacity-0 group-hover/msg:opacity-100 transition-opacity duration-150">
                    {[Copy, ThumbsUp, ThumbsDown, RotateCcw].map((Icon, i) => (
                      <button
                        key={i}
                        className="p-1.5 rounded-md transition-colors"
                        style={{ color: TEXT_DIM }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = TEXT_MUTED;
                          e.currentTarget.style.background = SURFACE_RAISED;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = TEXT_DIM;
                          e.currentTarget.style.background = "transparent";
                        }}
                      >
                        <Icon size={12.5} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ),
          )}

          {isThinking && (
            <div className="flex items-start gap-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  background: SURFACE_RAISED,
                  border: `1px solid ${BORDER_SOFT}`,
                }}
              >
                <Sparkles size={13} style={{ color: TEXT_MUTED }} />
              </div>
              <ThinkingDots />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* composer — tall, Claude-style */}
      <div className="shrink-0 px-6 pb-8 pt-3" style={{ background: SURFACE }}>
        <div className="mx-auto w-full max-w-[860px]">
          <div
            className="flex flex-col justify-between rounded-[28px] px-5 pt-5 pb-4 transition-colors duration-150"
            style={{
              background: SURFACE_RAISED,
              border: `1px solid ${BORDER_SOFT}`,
              minHeight: "210px",
            }}
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message Argus about ${
                role === "ADMIN"
                  ? "your company"
                  : role === "MANAGER"
                    ? "your team"
                    : "your tasks"
              }...`}
              rows={3}
              className="flex-1 resize-none bg-transparent outline-none text-[15px] leading-relaxed"
              style={{ color: TEXT }}
            />

            <div className="flex items-center justify-between mt-3">
              <button
                className="p-2 rounded-lg transition-colors"
                style={{ color: TEXT_DIM }}
                onMouseEnter={(e) => (e.currentTarget.style.color = TEXT_MUTED)}
                onMouseLeave={(e) => (e.currentTarget.style.color = TEXT_DIM)}
              >
                <Paperclip size={18} />
              </button>

              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 disabled:cursor-not-allowed"
                style={{
                  background: input.trim() ? TEXT : BORDER,
                  color: input.trim() ? SURFACE : TEXT_DIM,
                }}
              >
                <ArrowUp size={18} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          <p
            className="text-[10.5px] text-center mt-2.5"
            style={{ color: TEXT_DIM }}
          >
            AI can make mistakes. Verify important information before acting on
            it.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AiChat;
