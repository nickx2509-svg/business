"use client";

import { useState } from "react";
import axios from "axios";
import { X, Upload } from "lucide-react";

type Props = {
  taskId: string;
  onClose: () => void;
  onSuccess: () => void;
};

export default function ProofModal({ taskId, onClose, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!file) {
      setError("Please select a file");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("note", note);

      await axios.post(`/api/tasks/${taskId}/submit-proof`, formData, {
        withCredentials: true,
      });

      onSuccess();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl p-6 flex flex-col gap-4"
        style={{ background: "#242424", border: "1px solid #2e2e2e" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="flex items-center justify-between">
          <p className="text-[14px] font-medium text-foreground">
            Submit Proof
          </p>
          <button
            onClick={onClose}
            className="text-muted hover:text-foreground transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* file upload */}
        <label
          className="flex flex-col items-center justify-center gap-2 rounded-xl cursor-pointer transition-colors py-8"
          style={{
            background: file ? "#182a1e" : "#1a1a1a",
            border: `1px dashed ${file ? "#3aaa6e" : "#333"}`,
          }}
        >
          <Upload size={16} style={{ color: file ? "#3aaa6e" : "#444" }} />
          <span
            className="text-[12px]"
            style={{ color: file ? "#3aaa6e" : "#555" }}
          >
            {file ? file.name : "Click to upload file"}
          </span>
          <span className="text-[10px]" style={{ color: "#444" }}>
            image, pdf, screenshot
          </span>
          <input
            type="file"
            className="hidden"
            accept="image/*,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>

        {/* note */}
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a note (optional)"
          rows={3}
          className="w-full rounded-xl px-3 py-2.5 text-[13px] text-foreground resize-none outline-none"
          style={{ background: "#1a1a1a", border: "1px solid #2e2e2e" }}
        />

        {/* error */}
        {error && (
          <p className="text-[12px]" style={{ color: "#c0504f" }}>
            {error}
          </p>
        )}

        {/* buttons */}
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="text-[13px] text-muted hover:text-foreground transition-colors px-3 py-1.5"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !file}
            className="text-[13px] px-4 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
            style={{
              background: "#153a26",
              color: "#3aaa6e",
              border: "1px solid #1f4d33",
            }}
          >
            {loading ? "Uploading..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
