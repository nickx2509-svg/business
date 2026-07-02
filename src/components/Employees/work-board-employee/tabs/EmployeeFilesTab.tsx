"use client";

import {
  FileText,
  ImageIcon,
  Link2,
  Download,
  ExternalLink,
  FolderOpen,
  Search,
  Star,
  Clock3,
  FileSpreadsheet,
  FileCode2,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTaskFiles } from "../../../../hook/task/useTaskFiles";
import UploadTaskFileModal from "../../../task/UploadTaskFileModal";
import EmployeeLinksTab from "./EmployeeLinksTab";
import { toast } from "sonner";

type Props = {
  taskId: string;
  task: any;
};

type TaskFile = {
  _id: string;
  name: string;
  url: string;
  size?: number;
  mimeType?: string;
  uploadedByUserId?: {
    name: string;
  };
  createdAt: string;
};

function getFileIcon(mimeType?: string) {
  if (!mimeType) {
    return <FileText size={20} className="text-[#6DB2F8]" />;
  }

  if (mimeType.startsWith("image/")) {
    return <ImageIcon size={20} className="text-[#E8A030]" />;
  }

  if (mimeType.includes("javascript") || mimeType.includes("typescript")) {
    return <FileCode2 size={20} className="text-[#6DB2F8]" />;
  }

  return <FileText size={20} className="text-[#52C48A]" />;
}

function EmployeeFilesTab({ taskId, task }: Props) {
  const [selectedFile, setSelectedFile] = useState<TaskFile | null>(null);

  const [search, setSearch] = useState("");
  const [files, setFiles] = useState<TaskFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [openUpload, setOpenUpload] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const { getFiles } = useTaskFiles();

  async function loadFiles() {
    const data = await getFiles(taskId);

    setFiles(data);
  }
  useEffect(() => {
    loadFiles();
  }, []);
  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(search.toLowerCase()),
  );
  const totalFiles = files.length;

  const imageCount = files.filter((f) =>
    f.mimeType?.startsWith("image/"),
  ).length;

  const documentCount = totalFiles - imageCount;

  const totalStorage = files.reduce((sum, file) => sum + (file.size || 0), 0);

  function formatSize(bytes: number) {
    if (!bytes) return "0 KB";

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  function formatStorage(bytes: number) {
    if (bytes === 0) return "0 B";

    const kb = 1024;
    const mb = kb * 1024;
    const gb = mb * 1024;

    if (bytes >= gb) {
      return `${(bytes / gb).toFixed(2)} GB`;
    }

    if (bytes >= mb) {
      return `${(bytes / mb).toFixed(2)} MB`;
    }

    if (bytes >= kb) {
      return `${(bytes / kb).toFixed(2)} KB`;
    }

    return `${bytes} B`;
  }
  return (
    <div className="space-y-6">
      {/* TOP HEADER */}
      {errorBanner && (
        <div
          className="
        fixed
        top-6
        right-6
        z-[99999]

        w-[420px]

        rounded-[22px]

        border
        border-[#7A2B2B]

        bg-[#241313]

        p-5

        shadow-[0_20px_60px_rgba(0,0,0,0.45)]
      "
        >
          <div className="flex gap-3">
            <div
              className="
            w-[10px]
            h-[10px]
            rounded-full

            bg-[#FF5A5A]

            mt-[7px]
            shrink-0
          "
            />

            <div>
              <h4
                className="
              text-[#FF9D9D]
              font-semibold
              text-[14px]
            "
              >
                Workspace Modification Restricted
              </h4>

              <p
                className="
              mt-2
              text-[13px]
              leading-relaxed

              text-[#D9A4A4]
            "
              >
                {errorBanner}
              </p>
            </div>
          </div>
        </div>
      )}

      <div
        className="
          rounded-[28px]
          border border-[#343431]
          bg-[#232320]
          p-7
        "
      >
        {/* TITLE */}

        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-[7px] h-[7px] rounded-full bg-[#6DB2F8]" />

              <span
                className="
                  text-[11px]
                  uppercase
                  tracking-[0.10em]
                  font-semibold
                  text-[#6DB2F8]
                "
              >
                Workspace Resources
              </span>
            </div>
            <h2
              className="
                text-[28px]
                font-semibold
                text-[#F5F3EF]
                tracking-[-0.03em]
              "
            >
              Files & Assets
            </h2>

            <p className="text-[14px] text-[#7D7871] mt-3 max-w-[680px] leading-relaxed">
              Everything required to complete this workflow lives here —
              documents, references, design assets, engineering resources and
              shared workspace links.
            </p>
          </div>

          {/* SEARCH */}

          <div className="relative">
            <Search
              size={15}
              className="
                absolute
                left-4
                top-1/2
                -translate-y-1/2
                text-[#6F6A63]
              "
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="
                w-[260px]
                h-[46px]

                rounded-[16px]

                bg-[#262624]

                border border-[#343431]

                pl-11
                pr-4

                text-[13px]
                text-[#F5F3EF]

                outline-none

                focus:border-[#6DB2F8]

                transition-all
              "
            />
          </div>
        </div>

        {/* STATS */}

        <div className="grid grid-cols-4 gap-4 mt-7">
          <div
            className="
              rounded-[20px]
              border border-[#343431]
              bg-[#262624]
              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Total Files
            </p>

            <h3 className="text-[28px] font-semibold text-[#F5F3EF] mt-2">
              {totalFiles}
            </h3>
          </div>

          <div
            className="
              rounded-[20px]
              border border-[#343431]
              bg-[#262624]
              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Shared Links
            </p>

            <h3 className="text-[28px] font-semibold text-[#6DB2F8] mt-2">
              {imageCount}
            </h3>
          </div>

          <div
            className="
              rounded-[20px]
              border border-[#343431]
              bg-[#262624]
              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Secure Files
            </p>

            <h3 className="text-[28px] font-semibold text-[#52C48A] mt-2">
              {documentCount}
            </h3>
          </div>

          <div
            className="
              rounded-[20px]
              border border-[#343431]
              bg-[#262624]
              p-5
            "
          >
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
              Total Storage
            </p>

            <h3 className="text-[28px] font-semibold text-[#E8A030] mt-2">
              {formatStorage(totalStorage)}
            </h3>
          </div>
        </div>
      </div>

      {/* WORKSPACE LINKS */}
      <EmployeeLinksTab taskId={taskId} task={task} />
      {/* FILE LIST */}

      <div
        className="
          rounded-[28px]
          border border-[#343431]
          bg-[#232320]
          p-6
        "
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-[20px] font-semibold text-[#F5F3EF]">
              Shared Files
            </h3>

            <p className="text-[13px] text-[#7D7871] mt-1">
              Assets and resources attached to this workflow
            </p>
          </div>

          <button
            onClick={() => {
              if (task?.status === "VERIFIED") {
                setErrorBanner(
                  "This workflow has already been verified. New files can no longer be uploaded.",
                );

                setTimeout(() => {
                  setErrorBanner("");
                }, 4000);

                return;
              }

              setOpenUpload(true);
            }}
            className="
              h-[42px]
              px-4

              rounded-[14px]

              bg-[#2D2D2A]

              border border-[#383834]

              text-[13px]
              text-[#F5F3EF]

              hover:bg-[#343431]

              transition-all
            "
          >
            Upload File
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {files.map((file) => {
            return (
              <div
                key={file._id}
                className="
    group
    min-h-[84px]
    rounded-[22px]
    border border-[#343431]
    bg-[#262624]
    px-5
    flex items-center justify-between
    hover:bg-[#2D2D2A]
    hover:border-[#3A3A36]
    transition-all duration-200
    cursor-pointer
  "
              >
                {/* LEFT */}

                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className="
    w-[60px]
    h-[60px]
    rounded-[18px]
    overflow-hidden
    border border-[#383834]
    bg-[#2D2D2A]
    flex items-center justify-center
  "
                  >
                    {file.mimeType?.startsWith("image/") ? (
                      <img
                        src={file.url}
                        alt={file.name}
                        className="
        w-full
        h-full
        object-cover
      "
                      />
                    ) : (
                      getFileIcon(file.mimeType)
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-[15px] text-[#F5F3EF] font-medium truncate">
                        {file.name}
                      </h4>

                      <div
                        className="
                          h-[24px]
                          px-2.5

                          rounded-full
                          border

                          flex items-center
                        "
                      >
                        <span className="text-[10px] font-medium">PDF</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className="text-[12px] text-[#8A847D]">
                        {file.mimeType || "Unknown"}
                      </span>

                      <div className="w-[4px] h-[4px] rounded-full bg-[#504E4A]" />

                      <span>{formatSize(file.size || 0)}</span>

                      <div className="w-[4px] h-[4px] rounded-full bg-[#504E4A]" />

                      <span>
                        Uploaded by {file.uploadedByUserId?.name || "Unknown"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* RIGHT */}

                <div className="flex items-center gap-5 flex-shrink-0">
                  <div className="flex items-center gap-2 text-[#6F6A63]">
                    <Clock3 size={13} />
                    <span>
                      {new Date(file.createdAt).toLocaleDateString()}
                    </span>{" "}
                  </div>

                  <div
                    className="
                      h-[34px]
                      px-3

                      rounded-[12px]

                      bg-[rgba(82,196,138,0.10)]

                      border border-[rgba(82,196,138,0.16)]

                      flex items-center gap-2
                    "
                  >
                    <ShieldCheck size={13} className="text-[#52C48A]" />

                    <span className="text-[11px] text-[#7EDBA8] font-medium">
                      Verified
                    </span>
                  </div>

                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      w-[40px]
                      h-[40px]

                      rounded-[14px]

                      bg-[#2D2D2A]

                      border border-[#383834]

                      flex items-center justify-center

                      hover:bg-[#343431]

                      transition-all

                      cursor-pointer
                    "
                  >
                    <Download size={16} className="text-[#D7D2CB]" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {selectedFile && (
        <div
          className="
      fixed
      inset-0
      z-[9999]
      bg-black/80
      flex
      items-center
      justify-center
      p-6
    "
        >
          <div
            className="
        relative
        bg-[#232320]
        border border-[#343431]
        rounded-[28px]
        max-w-6xl
        w-full
        p-6
      "
          >
            <button
              onClick={() => setSelectedFile(null)}
              className="
          absolute
          top-4
          right-4
          text-white
        "
            >
              ✕
            </button>

            {selectedFile.mimeType?.startsWith("image/") ? (
              <img
                src={selectedFile.url}
                alt={selectedFile.name}
                className="
            max-h-[80vh]
            w-full
            object-contain
          "
              />
            ) : selectedFile.mimeType?.includes("pdf") ? (
              <iframe
                src={selectedFile.url}
                className="
            w-full
            h-[80vh]
            rounded-xl
          "
              />
            ) : (
              <div className="py-20 text-center">
                <FileText size={60} className="mx-auto text-[#6DB2F8]" />

                <p className="mt-4 text-white">{selectedFile.name}</p>

                <a
                  href={selectedFile.url}
                  target="_blank"
                  rel="noreferrer"
                  className="
              inline-flex
              mt-5
              px-4
              py-2
              rounded-xl
              bg-[#6DB2F8]
              text-white
            "
                >
                  Download File
                </a>
              </div>
            )}
          </div>
        </div>
      )}
      <UploadTaskFileModal
        open={openUpload}
        onClose={() => setOpenUpload(false)}
        taskId={taskId}
        onUploaded={loadFiles}
      />
    </div>
  );
}

export default EmployeeFilesTab;
