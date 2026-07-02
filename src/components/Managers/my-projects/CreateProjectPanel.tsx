"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, Layout, Info, Calendar, Tag, Plus, ArrowRight } from "lucide-react";
import { useState, KeyboardEvent, useRef } from "react";
import { useCreateProject } from "../../../hook/projects/useCreateProject";

type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

type Props = {
  open: boolean;
  onClose: () => void;
};

const PRIORITY_CONFIG: {
  value: Priority;
  label: string;
  bg: string;
  border: string;
  text: string;
  activeBg: string;
  activeBorder: string;
  activeText: string;
}[] = [
  {
    value: "LOW",
    label: "Low",
    bg: "#1E2218",
    border: "#2A3020",
    text: "#7A9B5A",
    activeBg: "#2A3A1E",
    activeBorder: "#4A6B2A",
    activeText: "#A0C870",
  },
  {
    value: "MEDIUM",
    label: "Medium",
    bg: "#20201A",
    border: "#302E1E",
    text: "#B09040",
    activeBg: "#302A10",
    activeBorder: "#6B5418",
    activeText: "#D4A940",
  },
  {
    value: "HIGH",
    label: "High",
    bg: "#221C18",
    border: "#342616",
    text: "#B06840",
    activeBg: "#381E10",
    activeBorder: "#7A3A18",
    activeText: "#E07840",
  },
  {
    value: "CRITICAL",
    label: "Critical",
    bg: "#221818",
    border: "#341818",
    text: "#B04848",
    activeBg: "#3A1010",
    activeBorder: "#7A2020",
    activeText: "#E05050",
  },
];

const TABS = [
  { id: 0, label: "Basics", icon: Info },
  { id: 1, label: "Timeline", icon: Calendar },
  { id: 2, label: "Details", icon: Tag },
];

function CreateProjectPanel({ open, onClose }: Props) {
  const [tab, setTab] = useState(0);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [description, setDescription] = useState("");
  const tagInputRef = useRef<HTMLInputElement>(null);

  const { createProject, loading } = useCreateProject();

  function handleTagKey(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const clean = tagInput.replace(",", "").trim();
      if (clean && !tags.includes(clean)) setTags((t) => [...t, clean]);
      setTagInput("");
    }
    if (e.key === "Backspace" && tagInput === "" && tags.length) {
      setTags((t) => t.slice(0, -1));
    }
  }

  function removeTag(i: number) {
    setTags((t) => t.filter((_, idx) => idx !== i));
  }

  async function handleSubmit() {
    try {
      await createProject({
        title,
        description,
        priority,
        startDate,
        endDate,
        tags,
      });
      // reset
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
      setStartDate("");
      setEndDate("");
      setTags([]);
      setTagInput("");
      setTab(0);
      onClose();
    } catch (error) {
      console.log(error);
    }
  }

  function handleClose() {
    setTab(0);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[3px]"
          />

          {/* Center Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto w-full max-w-[460px]"
              style={{
                background: "#1C1A17",
                borderRadius: "20px",
                border: "1px solid #2E2B26",
                overflow: "hidden",
              }}
            >
              {/* Header */}
              <div className="flex items-start justify-between px-6 pt-5">
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: "#2A2621",
                      border: "1px solid #3A352E",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Layout size={20} color="#C4A97D" />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: 11,
                        letterSpacing: "0.07em",
                        color: "#6B6358",
                        textTransform: "uppercase",
                        marginBottom: 3,
                      }}
                    >
                      New workspace
                    </p>
                    <h2
                      style={{
                        fontSize: 18,
                        fontWeight: 500,
                        color: "#EDE8E0",
                      }}
                    >
                      Create Project
                    </h2>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: "#252219",
                    border: "1px solid #333028",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  <X size={16} color="#7A7268" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="flex gap-1 px-6 pt-4">
                {TABS.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      flex: 1,
                      height: 3,
                      borderRadius: 2,
                      background: t.id <= tab ? "#6B5418" : "#252219",
                      transition: "background 0.2s",
                    }}
                  />
                ))}
              </div>

              {/* Tabs */}
              <div className="flex gap-1 px-6 pt-3">
                {TABS.map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "7px 14px",
                        borderRadius: 9,
                        fontSize: 13,
                        cursor: "pointer",
                        border: active
                          ? "1px solid #3A352E"
                          : "1px solid transparent",
                        background: active ? "#2A2621" : "transparent",
                        color: active ? "#D4A96A" : "#6B6358",
                        transition: "all 0.15s",
                        fontWeight: active ? 500 : 400,
                      }}
                    >
                      <Icon size={14} />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Divider */}
              <div
                style={{
                  height: 1,
                  background: "#252219",
                  margin: "12px 24px 0",
                }}
              />

              {/* Body */}
              <div className="px-6 pb-6 pt-5">
                <AnimatePresence mode="wait">
                  {/* Tab 0 — Basics */}
                  {tab === 0 && (
                    <motion.div
                      key="basics"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.15 }}
                    >
                      {/* Project name */}
                      <div className="mb-4">
                        <label style={labelStyle}>Project name</label>
                        <input
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g. Workforce Mobile App"
                          style={inputStyle}
                          onFocus={(e) =>
                            (e.target.style.borderColor = "#6B5C3E")
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor = "#2E2B26")
                          }
                        />
                      </div>

                      {/* Priority chips */}
                      <div className="mb-4">
                        <label style={labelStyle}>Priority</label>
                        <div className="flex gap-2 flex-wrap">
                          {PRIORITY_CONFIG.map((p) => {
                            const active = priority === p.value;
                            return (
                              <button
                                key={p.value}
                                onClick={() => setPriority(p.value)}
                                style={{
                                  padding: "7px 16px",
                                  borderRadius: 9,
                                  fontSize: 12,
                                  fontWeight: 500,
                                  cursor: "pointer",
                                  border: `1px solid ${active ? p.activeBorder : p.border}`,
                                  background: active ? p.activeBg : p.bg,
                                  color: active ? p.activeText : p.text,
                                  transition: "all 0.15s",
                                }}
                              >
                                {p.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex justify-end mt-5">
                        <button onClick={() => setTab(1)} style={nextBtnStyle}>
                          Timeline <ArrowRight size={13} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Tab 1 — Timeline */}
                  {tab === 1 && (
                    <motion.div
                      key="timeline"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.15 }}
                    >
                      <div className="mb-4">
                        <label style={labelStyle}>Start date</label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          style={{ ...inputStyle, colorScheme: "dark" }}
                          onFocus={(e) =>
                            (e.target.style.borderColor = "#6B5C3E")
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor = "#2E2B26")
                          }
                        />
                      </div>
                      <div className="mb-4">
                        <label style={labelStyle}>Deadline</label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          style={{ ...inputStyle, colorScheme: "dark" }}
                          onFocus={(e) =>
                            (e.target.style.borderColor = "#6B5C3E")
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor = "#2E2B26")
                          }
                        />
                      </div>
                      <div className="flex justify-end mt-5">
                        <button onClick={() => setTab(2)} style={nextBtnStyle}>
                          Details <ArrowRight size={13} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* Tab 2 — Details */}
                  {tab === 2 && (
                    <motion.div
                      key="details"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.15 }}
                    >
                      {/* Tag pills */}
                      <div className="mb-4">
                        <label style={labelStyle}>
                          Tags{" "}
                          <span
                            style={{
                              color: "#3D3930",
                              fontWeight: 400,
                              fontSize: 11,
                            }}
                          >
                            — press Enter to add
                          </span>
                        </label>
                        <div
                          onClick={() => tagInputRef.current?.focus()}
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 6,
                            padding: "8px 12px",
                            borderRadius: 11,
                            border: "1px solid #2E2B26",
                            background: "#141310",
                            minHeight: 44,
                            alignItems: "center",
                            cursor: "text",
                          }}
                        >
                          {tags.map((tag, i) => (
                            <span
                              key={i}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 5,
                                padding: "3px 10px",
                                borderRadius: 7,
                                background: "#2A2621",
                                border: "1px solid #3A352E",
                                fontSize: 12,
                                color: "#C4A97D",
                              }}
                            >
                              {tag}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeTag(i);
                                }}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "#6B6358",
                                  cursor: "pointer",
                                  fontSize: 14,
                                  lineHeight: 1,
                                  padding: 0,
                                }}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                          <input
                            ref={tagInputRef}
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleTagKey}
                            placeholder={
                              tags.length === 0 ? "mobile, ai, design…" : ""
                            }
                            style={{
                              border: "none",
                              outline: "none",
                              background: "transparent",
                              color: "#EDE8E0",
                              fontSize: 13,
                              minWidth: 80,
                              fontFamily: "inherit",
                            }}
                          />
                        </div>
                      </div>

                      {/* Description */}
                      <div className="mb-4">
                        <label style={labelStyle}>Description</label>
                        <textarea
                          rows={4}
                          value={description}
                          onChange={(e) =>
                            setDescription(e.target.value.slice(0, 300))
                          }
                          placeholder="What is this project about?"
                          style={{
                            ...inputStyle,
                            height: "auto",
                            padding: "12px 14px",
                            resize: "none",
                          }}
                          onFocus={(e) =>
                            (e.target.style.borderColor = "#6B5C3E")
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor = "#2E2B26")
                          }
                        />
                        <p
                          style={{
                            fontSize: 11,
                            color: "#4A4540",
                            marginTop: 4,
                            textAlign: "right",
                          }}
                        >
                          {description.length} / 300
                        </p>
                      </div>

                      {/* Footer */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          gap: 8,
                          paddingTop: 16,
                          borderTop: "1px solid #252219",
                          marginTop: 4,
                        }}
                      >
                        <button onClick={handleClose} style={cancelBtnStyle}>
                          Cancel
                        </button>
                        <button
                          onClick={handleSubmit}
                          disabled={loading}
                          style={{
                            ...createBtnStyle,
                            opacity: loading ? 0.6 : 1,
                          }}
                        >
                          <Plus size={15} />
                          {loading ? "Creating…" : "Create Project"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Shared style objects ── */
const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 500,
  color: "#7A7268",
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  marginBottom: 7,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  height: 42,
  padding: "0 14px",
  borderRadius: 11,
  border: "1px solid #2E2B26",
  background: "#141310",
  color: "#EDE8E0",
  fontSize: 14,
  outline: "none",
  fontFamily: "inherit",
  transition: "border-color 0.15s",
};

const nextBtnStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 5,
  height: 36,
  padding: "0 16px",
  borderRadius: 9,
  fontSize: 12,
  fontWeight: 500,
  cursor: "pointer",
  background: "#252219",
  border: "1px solid #333028",
  color: "#C4A97D",
};

const cancelBtnStyle: React.CSSProperties = {
  height: 38,
  padding: "0 18px",
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
  background: "#1E1C18",
  border: "1px solid #2E2B26",
  color: "#7A7268",
};

const createBtnStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  height: 38,
  padding: "0 18px",
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
  background: "#2C2210",
  border: "1px solid #6B5418",
  color: "#D4A940",
};

export default CreateProjectPanel;
