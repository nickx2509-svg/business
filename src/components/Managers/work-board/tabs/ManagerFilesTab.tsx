"use client";

import React from "react";
import {
  FolderOpen,
  FileText,
  Link2,
  Upload,
  Plus,
  ExternalLink,
  Clock3,
  Search,
  ImageIcon,
  Trash2,
} from "lucide-react";

function ManagerFilesTab() {
  const files = [
    {
      name: "Landing_Page_Final.fig",
      size: "14.2 MB",
      uploadedBy: "Riya Sharma",
    },

    {
      name: "Client_Feedback.pdf",
      size: "2.1 MB",
      uploadedBy: "Ahmed Khan",
    },
  ];

  const links = [
    {
      title: "Live Website",
      url: "https://app.company.com",
    },

    {
      title: "Figma Design",
      url: "https://figma.com/project",
    },

    {
      title: "Github Repository",
      url: "https://github.com/company/project",
    },
  ];

  const images = [
    {
      name: "Homepage_Hero.png",
      uploadedBy: "Riya Sharma",
    },

    {
      name: "Dashboard_UI.jpg",
      uploadedBy: "Ahmed Khan",
    },
  ];
  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center gap-3">
          <FolderOpen size={18} className="text-[#6DB2F8]" />

          <div>
            <p className="text-[#6DB2F8] text-[11px] uppercase tracking-[0.08em]">
              Task Resources
            </p>

            <h2 className="mt-1 text-[#F5F3EF] text-[20px] font-semibold">
              Files & Links
            </h2>
          </div>
        </div>

        <p className="mt-4 text-[#8A847D] text-[13px]">
          Everything required to execute, review and verify this task.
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
          placeholder="Search files, images or links..."
          className="
      w-full
      h-[44px]

      rounded-[14px]

      bg-[#232320]
      border border-[#32322F]

      pl-11
      pr-4

      text-[#F5F3EF]
      text-[13px]

      placeholder:text-[#6F6A63]

      outline-none

      focus:border-[#454541]
    "
        />
      </div>

      {/* STATS */}

      <div className="grid grid-cols-4 gap-3">
        <div className="rounded-[16px] border border-[#32322F] bg-[#232320] p-4">
          <p className="text-[10px] uppercase text-[#6F6A63]">Files</p>

          <h3 className="mt-2 text-[20px] font-semibold text-[#F5F3EF]">
            {files.length}
          </h3>
        </div>

        <div className="rounded-[16px] border border-[#32322F] bg-[#232320] p-4">
          <p className="text-[10px] uppercase text-[#E8A030]">Images</p>

          <h3 className="mt-2 text-[20px] font-semibold text-[#E8A030]">
            {images.length}
          </h3>
        </div>

        <div className="rounded-[16px] border border-[#32322F] bg-[#232320] p-4">
          <p className="text-[10px] uppercase text-[#52C48A]">Links</p>

          <h3 className="mt-2 text-[20px] font-semibold text-[#52C48A]">
            {links.length}
          </h3>
        </div>

        <div className="rounded-[16px] border border-[#32322F] bg-[#232320] p-4">
          <p className="text-[10px] uppercase text-[#6DB2F8]">Storage</p>

          <h3 className="mt-2 text-[20px] font-semibold text-[#6DB2F8]">
            16.3 MB
          </h3>
        </div>
      </div>
      {/* ACTIONS */}

      <div className="flex gap-3">
        <button
          className="
            h-[42px]
            px-5

            rounded-[14px]

            bg-[rgba(107,178,248,0.10)]
            border border-[rgba(107,178,248,0.20)]

            text-[#6DB2F8]

            text-[13px]
            font-medium

            flex items-center gap-2
          "
        >
          <Upload size={15} />
          Upload File
        </button>

        <button
          className="
            h-[42px]
            px-5

            rounded-[14px]

            bg-[rgba(82,196,138,0.10)]
            border border-[rgba(82,196,138,0.20)]

            text-[#52C48A]

            text-[13px]
            font-medium

            flex items-center gap-2
          "
        >
          <Plus size={15} />
          Add Link
        </button>
      </div>

      {/* FILES */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <h3 className="text-[#F5F3EF] font-semibold mb-5">Attached Files</h3>

        <div className="space-y-3">
          {files.map((file) => (
            <div
              key={file.name}
              className="
                rounded-[16px]
                border border-[#32322F]
                bg-[#232320]
                p-4

                flex items-center justify-between
              "
            >
              <div className="flex items-center gap-3">
                <FileText size={16} className="text-[#E8A030]" />

                <div>
                  <p className="text-[#F5F3EF] text-[14px]">{file.name}</p>

                  <p className="text-[#8A847D] text-[12px] mt-1">
                    {file.size} • {file.uploadedBy}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  className="
      h-[34px]
      px-4

      rounded-[10px]

      bg-[#343431]
      border border-[#454541]

      text-[#F5F3EF]
      text-[12px]
    "
                >
                  Open
                </button>

                <button
                  className="
      w-[34px]
      h-[34px]

      rounded-[10px]

      bg-[rgba(232,96,96,0.08)]
      border border-[rgba(232,96,96,0.15)]

      flex items-center justify-center
    "
                >
                  <Trash2 size={13} className="text-[#E86060]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* IMAGES */}

      <div
        className="
    rounded-[24px]
    border border-[#32322F]
    bg-[#262624]
    p-6
  "
      >
        <h3 className="text-[#F5F3EF] font-semibold mb-5">Images</h3>

        <div className="space-y-3">
          {images.map((image) => (
            <div
              key={image.name}
              className="
          rounded-[16px]
          border border-[#32322F]
          bg-[#232320]
          p-4

          flex items-center justify-between
        "
            >
              <div className="flex items-center gap-3">
                <ImageIcon size={16} className="text-[#52C48A]" />

                <div>
                  <p className="text-[#F5F3EF] text-[14px]">{image.name}</p>

                  <p className="text-[#8A847D] text-[12px] mt-1">
                    {image.uploadedBy}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  className="
              h-[34px]
              px-4

              rounded-[10px]

              bg-[#343431]
              border border-[#454541]

              text-[#F5F3EF]
              text-[12px]
            "
                >
                  View
                </button>

                <button
                  className="
              w-[34px]
              h-[34px]

              rounded-[10px]

              bg-[rgba(232,96,96,0.08)]
              border border-[rgba(232,96,96,0.15)]

              flex items-center justify-center
            "
                >
                  <Trash2 size={13} className="text-[#E86060]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* LINKS */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <h3 className="text-[#F5F3EF] font-semibold mb-5">Shared Links</h3>

        <div className="space-y-3">
          {links.map((link) => (
            <div
              key={link.title}
              className="
                rounded-[16px]
                border border-[#32322F]
                bg-[#232320]
                p-4

                flex items-center justify-between
              "
            >
              <div>
                <p className="text-[#F5F3EF] text-[14px]">{link.title}</p>

                <p className="text-[#8A847D] text-[12px] mt-1">{link.url}</p>
              </div>

              <button
                className="
                  h-[34px]
                  px-4

                  rounded-[10px]

                  bg-[#343431]
                  border border-[#454541]

                  text-[#F5F3EF]
                  text-[12px]

                  flex items-center gap-2
                "
              >
                Open
                <ExternalLink size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* RECENT ACTIVITY */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center gap-2 mb-5">
          <Clock3 size={15} className="text-[#8A847D]" />

          <h3 className="text-[#F5F3EF] font-semibold">Resource Activity</h3>
        </div>

        <div className="space-y-3">
          <p className="text-[#D8D2CB] text-[13px]">
            Riya Sharma uploaded Landing_Page_Final.fig
          </p>

          <p className="text-[#D8D2CB] text-[13px]">
            Ahmed Khan attached Client_Feedback.pdf
          </p>

          <p className="text-[#D8D2CB] text-[13px]">
            Github Repository link added
          </p>
        </div>
      </div>
    </div>
  );
}

export default ManagerFilesTab;
