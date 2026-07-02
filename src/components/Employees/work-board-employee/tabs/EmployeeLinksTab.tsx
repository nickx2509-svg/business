"use client";

import {
  Github,
  FileText,
  Globe,
  Palette,
  Plus,
  ExternalLink,
  Link2,
} from "lucide-react";
import { useEffect, useState } from "react";
import AddLinkModal from "../../../task/AddLinkModal";
import { useTaskLinks } from "../../../../hook/task/useTaskLinks";

function getLinkIcon(type: string) {
  switch (type) {
    case "FIGMA":
      return <Palette size={18} className="text-[#B08CFF]" />;

    case "GITHUB":
      return <Github size={18} className="text-[#D7D2CB]" />;

    case "NOTION":
      return <FileText size={18} className="text-[#6DB2F8]" />;

    case "PRODUCTION":
      return <Globe size={18} className="text-[#52C48A]" />;

    default:
      return <Link2 size={18} className="text-[#D7D2CB]" />;
  }
}
type Props = {
  taskId: string;
  task: any;
};
export default function EmployeeLinksTab({ taskId, task }: Props) {
  const [openAddLink, setOpenAddLink] = useState(false);
  const [links, setLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState("");

  const { getLinks } = useTaskLinks();

  async function loadLinks() {
    try {
      const data = await getLinks(taskId);
      setLinks(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLinks();
  }, []);
  return (
    <div className="space-y-6">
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
                Workspace Locked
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
      {/* HEADER */}
      <div
        className="
          rounded-[28px]
          border border-[#343431]
          bg-[#232320]
          p-7
        "
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-[7px] h-[7px] rounded-full bg-[#6DB2F8]" />

              <span
                className="
                  text-[11px]
                  uppercase
                  tracking-[0.12em]
                  font-semibold
                  text-[#6DB2F8]
                "
              >
                External Resources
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
              Workspace Links
            </h2>

            <p
              className="
                mt-3
                text-[14px]
                text-[#7D7871]
                max-w-[700px]
              "
            >
              Connect external resources such as Github repositories, Figma
              files, documentation, production URLs and shared workspaces.
            </p>
          </div>

          <button
            onClick={() => {
              if (task?.status === "VERIFIED") {
                setErrorBanner(
                  "This workflow has been finalized and verified. Resource links can no longer be added.",
                );

                setTimeout(() => {
                  setErrorBanner("");
                }, 4000);

                return;
              }

              setOpenAddLink(true);
            }}
            className="
              h-[44px]
              px-4

              rounded-[14px]

              bg-[#2D2D2A]

              border border-[#383834]

              flex items-center gap-2

              text-[#F5F3EF]
              text-[13px]

              hover:bg-[#343431]

              transition-all
            "
          >
            <Plus size={15} />
            Add Link
          </button>
        </div>
      </div>
      {/* STATS */}
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-[22px] border border-[#343431] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Total Links
          </p>

          <h3 className="text-[28px] text-[#F5F3EF] font-semibold mt-2">
            {links.length}
          </h3>
        </div>

        <div className="rounded-[22px] border border-[#343431] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Github
          </p>

          <h3 className="text-[28px] text-[#D7D2CB] font-semibold mt-2">1</h3>
        </div>

        <div className="rounded-[22px] border border-[#343431] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Design
          </p>

          <h3 className="text-[28px] text-[#B08CFF] font-semibold mt-2">1</h3>
        </div>

        <div className="rounded-[22px] border border-[#343431] bg-[#232320] p-5">
          <p className="text-[11px] uppercase tracking-[0.08em] text-[#6F6A63]">
            Production
          </p>

          <h3 className="text-[28px] text-[#52C48A] font-semibold mt-2">1</h3>
        </div>
      </div>
      {/* LINKS */}
      <div
        className="
          rounded-[28px]
          border border-[#343431]
          bg-[#232320]
          p-6
        "
      >
        <div className="flex flex-col gap-4">
          {links.map((link) => (
            <button
              key={link._id}
              onClick={() => window.open(link.url, "_blank")}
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
              "
            >
              <div className="flex items-center gap-4">
                <div
                  className="
                    w-[54px]
                    h-[54px]

                    rounded-[18px]

                    bg-[#2D2D2A]

                    border border-[#383834]

                    flex items-center justify-center
                  "
                >
                  {getLinkIcon(link.type)}
                </div>

                <div className="text-left">
                  <h4 className="text-[15px] font-medium text-[#F5F3EF]">
                    {link.title}
                  </h4>

                  <p
                    className="
                      text-[12px]
                      text-[#7D7871]
                      mt-1
                    "
                  >
                    {link.url}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="
                    h-[30px]
                    px-3

                    rounded-full

                    bg-[rgba(109,178,248,0.10)]

                    border border-[rgba(109,178,248,0.15)]

                    flex items-center
                  "
                >
                  <span className="text-[10px] text-[#8BC2FF]">
                    {link.type}
                  </span>
                </div>

                <ExternalLink
                  size={16}
                  className="
                    text-[#8A847D]

                    group-hover:text-[#F5F3EF]

                    transition-all
                  "
                />
              </div>
            </button>
          ))}
        </div>
      </div>
      <AddLinkModal
        open={openAddLink}
        taskId={taskId}
        onClose={() => setOpenAddLink(false)}
        onCreated={loadLinks}
      />{" "}
    </div>
  );
}
