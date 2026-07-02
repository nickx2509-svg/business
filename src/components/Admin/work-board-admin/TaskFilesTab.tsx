"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Upload,
  Link2,
  Download,
  Eye,
  ShieldCheck,
  FileText,
  ImageIcon,
  User,
  Clock3,
  Trash2,
} from "lucide-react";
import { useTaskFiles } from "../../../hook/task/useTaskFiles";
import { useTaskLinks } from "../../../hook/task/useTaskLinks";
import UploadTaskFileModal from "../../task/UploadTaskFileModal";
import AddLinkModal from "../../task/AddLinkModal";
type Props = {
  taskId: any;
  task: any;
};
function TaskFilesTab({ taskId, task }: Props) {
  const [search, setSearch] = useState("");
  const [previewFile, setPreviewFile] = useState<any>(null);

  const { getFiles, uploadFile } = useTaskFiles();

  const { getLinks, createLink, deleteLink } = useTaskLinks();

  const [files, setFiles] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);
  async function loadData() {
    try {
      const fileData = await getFiles(taskId);

      const linkData = await getLinks(taskId);

      setFiles(fileData || []);
      setLinks(linkData || []);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const [openLinkModal, setOpenLinkModal] = useState(false);
  const [openUploadModal, setOpenUploadModal] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");

  return (
    <div className="space-y-6">
      {/* HERO */}
      {errorBanner && (
        <div
          className="
      fixed
      top-6
      right-6
      z-[99999]

      w-[460px]

      rounded-[24px]

      border
      border-[#7D2B2B]

      bg-[#241414]

      p-5

      shadow-[0_25px_60px_rgba(0,0,0,0.45)]
    "
        >
          <div className="flex gap-4">
            <div
              className="
          h-3
          w-3
          rounded-full
          bg-[#FF5A5A]
          mt-1
        "
            />

            <div>
              <h3 className="text-[#FFB1B1] font-semibold text-[15px]">
                Action Restricted
              </h3>

              <p className="mt-2 text-[13px] leading-relaxed text-[#D7A2A2]">
                {errorBanner}
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="rounded-[28px] border border-[#343431] bg-[#232320] p-7">
        <p className="text-[#6DB2F8] text-[12px] uppercase tracking-wider">
          Workspace Assets
        </p>

        <h2 className="mt-3 text-[28px] font-semibold text-[#F5F3EF]">
          Files & Resources
        </h2>

        <p className="mt-3 text-[#7D7871] text-[14px] max-w-[700px]">
          Manage files, screenshots, design assets and shared resources attached
          to this task.
        </p>
      </div>

      {/* STATS */}

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-[22px] border border-[#343431] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[12px]">TOTAL FILES</p>
          <h3 className="text-[#F5F3EF] text-[26px] font-semibold mt-2">12</h3>
        </div>

        <div className="rounded-[22px] border border-[#343431] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[12px]">IMAGES</p>
          <h3 className="text-[#E8A030] text-[26px] font-semibold mt-2">5</h3>
        </div>

        <div className="rounded-[22px] border border-[#343431] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[12px]">DOCUMENTS</p>
          <h3 className="text-[#52C48A] text-[26px] font-semibold mt-2">7</h3>
        </div>

        <div className="rounded-[22px] border border-[#343431] bg-[#262624] p-5">
          <p className="text-[#7D7871] text-[12px]">STORAGE</p>
          <h3 className="text-[#6DB2F8] text-[26px] font-semibold mt-2">
            18 MB
          </h3>
        </div>
      </div>

      {/* ACTION BAR */}

      <div className="rounded-[24px] border border-[#343431] bg-[#232320] p-5 flex items-center justify-between">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7D7871]"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="
              w-[280px]
              h-[46px]
              rounded-[14px]
              bg-[#262624]
              border border-[#343431]
              pl-10
              pr-4
              text-[#F5F3EF]
              outline-none
            "
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              if (task?.status === "VERIFIED") {
                setErrorBanner(
                  "This task has been finalized and verified. Resource links can no longer be added.",
                );

                setTimeout(() => {
                  setErrorBanner("");
                }, 4000);

                return;
              }

              setOpenLinkModal(true);
            }}
            className="
              h-[46px]
              px-5
              rounded-[14px]
              bg-[#2D2D2A]
              border border-[#343431]
              text-[#F5F3EF]
              flex items-center gap-2
            "
          >
            <Link2 size={15} />
            Add Link
          </button>

          <button
            onClick={() => {
              if (task?.status === "VERIFIED") {
                setErrorBanner(
                  "This task has been finalized and verified. Files can no longer be uploaded.",
                );

                setTimeout(() => {
                  setErrorBanner("");
                }, 4000);

                return;
              }

              setOpenUploadModal(true);
            }}
            className="
              h-[46px]
              px-5
              rounded-[14px]
              bg-[#6DB2F8]
              text-black
              font-medium
              flex items-center gap-2
            "
          >
            <Upload size={15} />
            Upload File
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {links.map((link) => (
          <div
            key={link._id}
            className="
        rounded-[18px]
        border border-[#343431]
        bg-[#262624]
        p-4
      "
          >
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-white">{link.title}</h4>

                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#6DB2F8]"
                >
                  Open Link
                </a>
              </div>

              <button
                onClick={async () => {
                  await deleteLink(link._id);

                  loadData();
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* FILES */}

      <div className="space-y-3">
        {files.map((file) => (
          <div
            key={file.id}
            className="
              rounded-[22px]
              border border-[#343431]
              bg-[#262624]
              p-5
              flex items-center justify-between
            "
          >
            <div className="flex items-center gap-4">
              <div className="w-[56px] h-[56px] rounded-[16px] overflow-hidden bg-[#2D2D2A] border border-[#343431] flex items-center justify-center">
                {file.mimeType?.startsWith("image/") ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileText className="text-[#6DB2F8]" />
                )}
              </div>

              <div>
                <h4 className="text-[#F5F3EF] font-medium">Uploaded By</h4>

                <div className="flex gap-4 mt-2 text-[12px] text-[#7D7871]">
                  <span className="flex items-center gap-1">
                    <User size={12} />
                    {file.uploadedByUserId?.name}
                  </span>

                  <span className="flex items-center gap-1">
                    <Clock3 size={12} />
                    {new Date(file.createdAt).toLocaleDateString()}
                  </span>

                  <span>{file.size}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPreviewFile(file)}
                className="w-[40px] h-[40px] rounded-[12px] bg-[#2D2D2A] flex items-center justify-center"
              >
                <Eye size={16} />
              </button>

              <button className="w-[40px] h-[40px] rounded-[12px] bg-[#2D2D2A] flex items-center justify-center">
                <Download size={16} />
              </button>

              <button className="w-[40px] h-[40px] rounded-[12px] bg-[#2D2D2A] flex items-center justify-center">
                <Trash2 size={16} />
              </button>

              <div className="ml-2 px-3 h-[32px] rounded-full bg-[rgba(82,196,138,0.10)] border border-[rgba(82,196,138,0.18)] flex items-center gap-2">
                <ShieldCheck size={12} className="text-[#52C48A]" />
                <span className="text-[#7EDBA8] text-[11px]">Verified</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <AddLinkModal
        open={openLinkModal}
        onClose={() => setOpenLinkModal(false)}
        taskId={taskId}
        onCreated={loadData}
      />

      <UploadTaskFileModal
        open={openUploadModal}
        onClose={() => setOpenUploadModal(false)}
        taskId={taskId}
        onUploaded={loadData}
      />
      {previewFile && (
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
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="
        bg-[#232320]
        border border-[#343431]
        rounded-[24px]
        p-4
        max-w-6xl
        w-full
      "
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewFile(null)}
              className="mb-4 text-white"
            >
              Close
            </button>

            {previewFile.mimeType?.startsWith("image/") ? (
              <img
                src={previewFile.url}
                alt={previewFile.name}
                className="max-h-[80vh] w-full object-contain"
              />
            ) : (
              <iframe
                src={previewFile.url}
                className="w-full h-[80vh] rounded-xl"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskFilesTab;
