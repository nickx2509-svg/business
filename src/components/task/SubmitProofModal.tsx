"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";
import { useTaskActions } from "../../hook/task/useTaskAction";

type Props = {
  open: boolean;
  onClose: () => void;
  taskId: string;
};

export default function SubmitProofModal({ open, onClose, taskId }: Props) {
  const { submitProof, loading } = useTaskActions();

  const [file, setFile] = useState<File | null>(null);

  const [note, setNote] = useState("");

  if (!open) return null;

  async function handleSubmit() {
    if (!file) return;

    await submitProof(taskId, file, note);

    onClose();
  }

  return (
    <div className="fixed inset-0 z-[999] bg-black/50 flex items-center justify-center">
      <div
        className="
          w-[520px]

          rounded-[28px]

          bg-[#232320]

          border border-[#343431]

          p-6
        "
      >
        <div className="flex justify-between items-center">
          <h2 className="text-white text-xl font-semibold">Submit Proof</h2>

          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="mt-6">
          <label
            className="
              h-[140px]

              rounded-[20px]

              border-2

              border-dashed

              border-[#3A3A36]

              flex

              flex-col

              items-center

              justify-center

              cursor-pointer
            "
          >
            <Upload size={24} />

            <p className="mt-3 text-[#A39D95]">
              Upload screenshot / image / pdf
            </p>

            <input
              hidden
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

          {file && <p className="mt-3 text-[#6DB2F8]">{file.name}</p>}

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Explain proof..."
            className="
              mt-5

              w-full

              h-[120px]

              rounded-[18px]

              bg-[#2B2B28]

              border border-[#343431]

              p-4

              text-white
            "
          />

          <button
            disabled={loading || !file}
            onClick={handleSubmit}
            className="
              mt-5

              w-full

              h-[48px]

              rounded-[16px]

              bg-[rgba(232,136,74,0.14)]

              border border-[rgba(232,136,74,0.24)]

              text-[#F0B084]
            "
          >
            Submit Proof
          </button>
        </div>
      </div>
    </div>
  );
}
