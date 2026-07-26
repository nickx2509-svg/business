"use client";

import { useState } from "react";
import {
  Upload,
  X,
  Link2,
  Github,
  FileText,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useTaskActions } from "../../hook/task/useTaskAction";

const C = {
  bg0: "#17161A",
  bg1: "#1D1B21",
  bg2: "#242229",
  bg3: "#2E2B33",
  bg4: "#3A3641",
  text0: "#F1EEEA",
  text1: "#C7C2C9",
  text2: "#8B8790",
  text3: "#5A5661",
  blue: "#8FB3F5",
  orange: "#E8935E",
  red: "#E08477",
};

type Props = {
  open: boolean;
  onClose: () => void;
  taskId: string;
  onSuccess?: (task: any) => void;
};

export default function SubmitProofModal({
  open,
  onClose,
  taskId,
  onSuccess,
}: Props) {
  const { submitProof, submitLoading, error } = useTaskActions();

  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [previewLink, setPreviewLink] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  if (!open) return null;

  const hasAnyProof =
    !!file || !!summary.trim() || !!githubLink.trim() || !!previewLink.trim();

  function reset() {
    setFile(null);
    setSummary("");
    setGithubLink("");
    setPreviewLink("");
    setLocalError(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit() {
    if (!hasAnyProof) {
      setLocalError("Add at least a file, summary, or link before submitting.");
      return;
    }
    setLocalError(null);

    const res = await submitProof(taskId, {
      file,
      summary: summary.trim() || undefined,
      githubLink: githubLink.trim() || undefined,
      previewLink: previewLink.trim() || undefined,
    });

    if (res?.task) {
      onSuccess?.(res.task);
      reset();
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 520,
          maxWidth: "100%",
          borderRadius: 22,
          background: C.bg1,
          border: `1px solid ${C.bg3}`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 20px",
            borderBottom: `1px solid ${C.bg3}`,
          }}
        >
          <div>
            <h2
              style={{
                fontSize: 16,
                fontWeight: 650,
                color: C.text0,
                margin: 0,
              }}
            >
              Submit proof
            </h2>
            <p style={{ fontSize: 11.5, color: C.text3, marginTop: 2 }}>
              Attach a file, link, or note as evidence of completed work
            </p>
          </div>
          <button
            onClick={handleClose}
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              border: `1px solid ${C.bg3}`,
              background: C.bg2,
              color: C.text2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={15} />
          </button>
        </div>

        <div
          style={{
            padding: 20,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <label
            style={{
              height: 130,
              borderRadius: 16,
              border: `1.5px dashed ${file ? C.blue : C.bg4}`,
              background: file ? "rgba(143,179,245,0.06)" : C.bg2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "border-color 120ms ease, background 120ms ease",
            }}
          >
            {file ? (
              <>
                <CheckCircle2 size={22} color={C.blue} />
                <p
                  style={{
                    marginTop: 8,
                    fontSize: 12.5,
                    color: C.text0,
                    fontWeight: 600,
                  }}
                >
                  {file.name}
                </p>
                <p style={{ fontSize: 10.5, color: C.text3, marginTop: 2 }}>
                  Click to replace
                </p>
              </>
            ) : (
              <>
                <Upload size={20} color={C.text2} />
                <p style={{ marginTop: 8, fontSize: 12, color: C.text2 }}>
                  Upload screenshot, image, or PDF
                </p>
              </>
            )}
            <input
              hidden
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label
              style={{
                fontSize: 11,
                color: C.text2,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <FileText size={12} /> Summary
            </label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Briefly explain what you did..."
              style={{
                width: "100%",
                height: 90,
                borderRadius: 12,
                background: C.bg2,
                border: `1px solid ${C.bg3}`,
                padding: "10px 12px",
                color: C.text0,
                fontSize: 12.5,
                resize: "none",
                outline: "none",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <label
                style={{
                  fontSize: 11,
                  color: C.text2,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Github size={12} /> GitHub link
              </label>
              <input
                value={githubLink}
                onChange={(e) => setGithubLink(e.target.value)}
                placeholder="https://github.com/..."
                style={{
                  height: 38,
                  borderRadius: 10,
                  background: C.bg2,
                  border: `1px solid ${C.bg3}`,
                  padding: "0 12px",
                  color: C.text0,
                  fontSize: 12,
                  outline: "none",
                }}
              />
            </div>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <label
                style={{
                  fontSize: 11,
                  color: C.text2,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Link2 size={12} /> Preview link
              </label>
              <input
                value={previewLink}
                onChange={(e) => setPreviewLink(e.target.value)}
                placeholder="https://..."
                style={{
                  height: 38,
                  borderRadius: 10,
                  background: C.bg2,
                  border: `1px solid ${C.bg3}`,
                  padding: "0 12px",
                  color: C.text0,
                  fontSize: 12,
                  outline: "none",
                }}
              />
            </div>
          </div>

          {(localError || error) && (
            <p style={{ fontSize: 11.5, color: C.red }}>
              {localError || error}
            </p>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button
              onClick={handleClose}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 12,
                border: `1px solid ${C.bg3}`,
                background: "transparent",
                color: C.text1,
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              disabled={submitLoading}
              onClick={handleSubmit}
              style={{
                flex: 2,
                height: 44,
                borderRadius: 12,
                border: "1px solid rgba(232,147,94,0.32)",
                background: "rgba(232,147,94,0.14)",
                color: C.orange,
                fontSize: 12.5,
                fontWeight: 650,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                cursor: submitLoading ? "not-allowed" : "pointer",
                opacity: submitLoading ? 0.7 : 1,
              }}
            >
              {submitLoading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <CheckCircle2 size={14} />
              )}
              {submitLoading ? "Submitting..." : "Submit proof"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
