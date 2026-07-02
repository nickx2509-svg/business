"use client";

import React, { useRef, useState } from "react";
import {
  Upload,
  Link2,
  Search,
  FileText,
  Image as ImageIcon,
  FileSpreadsheet,
  Download,
  ExternalLink,
  Clock3,
} from "lucide-react";
import { useProjectFiles } from "../../../../hook/manager/projects/useProjectFiles";
import { useProjectFileActions } from "../../../../hook/manager/projects/useProjectFileActions";
import AddProjectLinkModal from "../../../modals/AddProjectLinkModal";
type Props = {
  projectId: any;
};
function ProjectFiles({ projectId }: Props) {
  const { stats, files, links, recentActivity, loading, refetch } =
    useProjectFiles(projectId);
  const { uploadFile, addLink } = useProjectFileActions();
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [openLinkModal, setOpenLinkModal] = useState(false);

  function FileIcon({ type }: { type: string }) {
    if (type === "PNG") {
      return <ImageIcon size={16} className="text-[#A78BFA]" />;
    }

    if (type === "XLSX") {
      return <FileSpreadsheet size={16} className="text-[#52C48A]" />;
    }

    return <FileText size={16} className="text-[#6DB2F8]" />;
  }

  async function handleUpload(file: File) {
    const formData = new FormData();

    formData.append("type", "FILE");

    formData.append("file", file);

    const success = await uploadFile(projectId, formData);

    if (success) {
      refetch();
    }
  }
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [linkType, setLinkType] = useState("OTHER");
  async function handleAddLink(data: {
    title: string;
    url: string;
    linkType: string;
  }) {
    const formData = new FormData();

    formData.append("type", "LINK");
    formData.append("title", data.title);
    formData.append("url", data.url);
    formData.append("linkType", data.linkType);

    const success = await addLink(projectId, formData);

    if (!success) return;

    refetch();

    setOpenLinkModal(false);
  }

  return (
    <div className="space-y-6">
      {/* STATS */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Total Files
          </p>

          <h3 className="mt-2 text-[24px] font-semibold text-[#F5F3EF]">
            {stats?.totalFiles}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            External Links
          </p>

          <h3 className="mt-2 text-[24px] font-semibold text-[#F5F3EF]">
            {stats?.totalLinks}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Storage Used
          </p>

          <h3 className="mt-2 text-[24px] font-semibold text-[#F5F3EF]">
            {stats?.storageUsed}
          </h3>
        </div>

        <div className="rounded-[18px] border border-[#2E2E2B] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Last Upload
          </p>

          <h3 className="mt-2 text-[16px] font-semibold text-[#F5F3EF]">
            {stats?.lastUpload
              ? new Date(stats.lastUpload).toLocaleDateString()
              : "-"}
          </h3>
        </div>
      </div>

      {/* ACTIONS */}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => fileRef.current?.click()}
          className="
    h-[42px]
    px-5

    rounded-[14px]

    bg-[rgba(109,178,248,0.10)]
    border border-[rgba(109,178,248,0.18)]

    text-[#8ABEF5]

    text-[13px]
    font-medium

    flex items-center gap-2

    hover:bg-[rgba(109,178,248,0.14)]

    transition-all
  "
        >
          <Upload size={15} />
          Upload File
        </button>

        <input
          ref={fileRef}
          type="file"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];

            if (!file) return;

            handleUpload(file);

            e.target.value = "";
          }}
        />

        <button
          onClick={() => setOpenLinkModal(true)}
          className="
    h-[42px]
    px-5

    rounded-[14px]

    bg-[rgba(167,139,250,0.10)]
    border border-[rgba(167,139,250,0.18)]

    text-[#BDA5FF]

    text-[13px]
    font-medium

    flex items-center gap-2

    hover:bg-[rgba(167,139,250,0.14)]

    transition-all
  "
        >
          <Link2 size={15} />
          Add Link
        </button>

        <div className="relative ml-auto w-[280px]">
          <Search
            size={14}
            className="
              absolute
              left-3
              top-1/2
              -translate-y-1/2

              text-[#5A5651]
            "
          />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);

              refetch(e.target.value);
            }}
            placeholder="Search files..."
            className="
              w-full
              h-[42px]

              pl-9
              pr-3

              rounded-[12px]

              border border-[#363632]

              bg-[#262624]

              text-[#F5F3EF]
              text-[13px]

              outline-none
            "
          />
        </div>
      </div>

      {/* FILES */}

      <div className="rounded-[22px] border border-[#2A2A27] bg-[#1B1B19] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#2A2A27]">
          <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
            Project Documents
          </h3>

          <p className="mt-1 text-[13px] text-[#77726B]">
            Requirements, designs, contracts, specifications and project assets.
          </p>
        </div>

        <div className="p-4 space-y-3">
          {files.map((file: any) => (
            <div
              key={file.id}
              className="
                rounded-[16px]

                border border-[#2A2A27]

                bg-[#1F1F1D]

                hover:bg-[#242421]
                hover:border-[#3B3B36]

                transition-all

                px-5
                py-4
              "
            >
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className="
                      w-10
                      h-10

                      rounded-[12px]

                      bg-[#292926]

                      flex
                      items-center
                      justify-center
                    "
                  >
                    <FileIcon type={file.extension} />
                  </div>

                  <div>
                    <h4 className="text-[14px] font-medium text-[#F5F3EF]">
                      {file.title}
                    </h4>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-[#77726B]">
                      <span>{file.extension}</span>

                      <span>•</span>

                      <span>{file.size}</span>

                      <span>•</span>

                      <span>{file.uploadedBy?.name}</span>

                      <span>•</span>

                      <span>
                        {new Date(file.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    window.open(file.url, "_blank");
                  }}
                  className="
                    w-9
                    h-9

                    rounded-[10px]

                    border border-[#333330]

                    flex
                    items-center
                    justify-center

                    text-[#B7B1AA]

                    hover:bg-[#292926]
                  "
                >
                  <Download size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* LINKS */}

      <div className="rounded-[22px] border border-[#2A2A27] bg-[#1B1B19] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#2A2A27]">
          <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
            External Resources
          </h3>

          <p className="mt-1 text-[13px] text-[#77726B]">
            Connected tools, repositories and documentation.
          </p>
        </div>

        <div className="p-4 space-y-3">
          {links.map((link: any, index) => (
            <div
              key={index}
              className="
                rounded-[16px]

                border border-[#2A2A27]

                bg-[#1F1F1D]

                hover:bg-[#242421]
                hover:border-[#3B3B36]

                transition-all

                px-5
                py-4
              "
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[14px] font-medium text-[#F5F3EF]">
                    {link.title}
                  </h4>

                  <div className="mt-2 flex items-center gap-2 text-[12px] text-[#77726B]">
                    <Link2 size={12} />

                    <span>{link.url}</span>

                    <span>•</span>

                    <span>{link.uploadedBy?.name}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    window.open(link.url, "_blank");
                  }}
                  className="
                    w-9
                    h-9

                    rounded-[10px]

                    border border-[#333330]

                    flex
                    items-center
                    justify-center

                    text-[#B7B1AA]

                    hover:bg-[#292926]
                  "
                >
                  <ExternalLink size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACTIVITY */}

      <div className="rounded-[22px] border border-[#2A2A27] bg-[#1B1B19] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Clock3 size={15} className="text-[#6DB2F8]" />

          <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
            Recent File Activity
          </h3>
        </div>

        {recentActivity.map((item: any) => (
          <div key={item.id} className="text-[13px] text-[#C8C4BD]">
            {item.uploadedBy?.name}

            {" uploaded "}

            <span className="text-[#8ABEF5]">{item.title}</span>
          </div>
        ))}
      </div>
      <AddProjectLinkModal
        open={openLinkModal}
        onClose={() => setOpenLinkModal(false)}
        onSave={handleAddLink}
      />
    </div>
  );
}

export default ProjectFiles;
