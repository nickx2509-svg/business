"use client";

import {
  Upload,
  Link2,
  FileText,
  Send,
  AlertCircle,
  PlayCircle,
} from "lucide-react";

type Props = {
  summary: string;
  setSummary: (v: string) => void;

  githubLink: string;
  setGithubLink: (v: string) => void;

  previewLink: string;
  setPreviewLink: (v: string) => void;

  file: File | null;
  setFile: (v: File | null) => void;

  loading: boolean;

  onSubmit: () => void;
};

export default function ProofSubmissionForm({
  summary,
  setSummary,
  githubLink,
  setGithubLink,
  previewLink,
  setPreviewLink,
  file,
  setFile,
  loading,
  onSubmit,
}: Props) {
  return (
    <div
      className="
      rounded-[26px]
      border border-[#32322F]
      bg-[#262624]
      p-6
    "
    >
      <div>
        <h3 className="text-[20px] font-semibold text-[#F5F3EF]">
          Submit Execution Proof
        </h3>

        <p className="mt-2 text-[14px] text-[#8A847D]">
          Upload screenshots, github links, preview links and completion notes.
        </p>
      </div>

      <div className="mt-8 space-y-5">
        <div>
          <label className="text-[13px] text-[#B7B1AA] font-medium">
            Completion Summary
          </label>

          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="
              mt-3
              w-full
              h-[150px]
              rounded-[20px]
              bg-[#21211F]
              border border-[#343431]
              px-5
              py-4
              text-[#F5F3EF]
              outline-none
            "
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[13px] text-[#B7B1AA]">Preview Link</label>

            <div
              className="
              mt-3
              h-[54px]
              rounded-[18px]
              bg-[#21211F]
              border border-[#343431]
              px-4
              flex items-center gap-3
            "
            >
              <Link2 size={16} className="text-[#6DB2F8]" />

              <input
                value={previewLink}
                onChange={(e) => setPreviewLink(e.target.value)}
                placeholder="https://..."
                className="flex-1 bg-transparent outline-none text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-[13px] text-[#B7B1AA]">Github Link</label>

            <div
              className="
              mt-3
              h-[54px]
              rounded-[18px]
              bg-[#21211F]
              border border-[#343431]
              px-4
              flex items-center gap-3
            "
            >
              <FileText size={16} className="text-[#A8D2FF]" />

              <input
                value={githubLink}
                onChange={(e) => setGithubLink(e.target.value)}
                placeholder="https://github.com/..."
                className="flex-1 bg-transparent outline-none text-white"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="text-[13px] text-[#B7B1AA]">
            Upload Screenshot / File
          </label>

          <label
            className="
            mt-3
            h-[120px]
            w-full
            rounded-[24px]
            border border-dashed border-[#3B3B37]
            bg-[#21211F]
            flex flex-col items-center justify-center
            gap-3
            cursor-pointer
          "
          >
            <input
              hidden
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />

            <Upload size={20} className="text-[#A8D2FF]" />

            <p className="text-white">
              {file ? file.name : "Upload proof file"}
            </p>
          </label>
        </div>

        <div
          className="
          rounded-[18px]
          border border-[rgba(232,160,48,0.18)]
          bg-[rgba(232,160,48,0.06)]
          p-4
          flex gap-3
        "
        >
          <AlertCircle size={18} className="text-[#E8A030]" />

          <div>
            <p className="text-[#F0B84A] text-[13px] font-medium">
              Include enough context
            </p>

            <p className="text-[#B39A67] text-[12px] mt-1">
              Managers should instantly understand what was completed.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            disabled={loading}
            onClick={onSubmit}
            className="
              h-[52px]
              px-6
              rounded-[18px]
              bg-[#6DB2F8]
              text-white
              flex items-center gap-2
            "
          >
            <Send size={16} />
            {loading ? "Submitting..." : "Submit Proof"}
          </button>

          <button
            className="
              h-[52px]
              px-6
              rounded-[18px]
              border border-[#343431]
              bg-[#2B2B28]
              text-[#B7B1AA]
              flex items-center gap-2
            "
          >
            <PlayCircle size={16} />
            Save Draft
          </button>
        </div>
      </div>
    </div>
  );
}
