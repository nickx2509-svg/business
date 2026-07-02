"use client";

import { useState } from "react";

import {
  MoreHorizontal,
  Pencil,
  Eye,
  Activity,
  Copy,
  Archive,
  Trash2,
} from "lucide-react";

import EditTaskModal from "./EditTaskModal";

type Props = {
  task: any;
  role: string;
};

export default function TaskRowMenu({ task, role }: Props) {
  const [open, setOpen] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="
          w-[36px]
          h-[36px]
          rounded-[12px]
          bg-[#2C2C29]
          border border-[#3A3A36]
          flex items-center justify-center
          hover:bg-[#343430]
          transition-all
        "
      >
        <MoreHorizontal size={15} className="text-[#A39D95]" />
      </button>

      {open && (
        <div
          className="
            absolute
            right-0
            top-[42px]
            w-[230px]
            rounded-[18px]
            border border-[#343431]
            bg-[#232320]
            p-2
            z-50
            shadow-xl
          "
        >
          <MenuItem icon={<Eye size={15} />} label="Open Details" />

          <MenuItem
            warning
            icon={<Pencil size={15} />}
            label="Edit Task"
            onClick={() => {
              setOpen(false);
              setOpenEdit(true);
            }}
          />

          <MenuItem icon={<Activity size={15} />} label="View Activity" />

          <MenuItem icon={<Copy size={15} />} label="Copy Task ID" />

          <MenuItem icon={<Archive size={15} />} label="Archive Task" />

          <div className="h-px bg-[#343431] my-2" />

          <MenuItem danger icon={<Trash2 size={15} />} label="Delete Task" />
        </div>
      )}

      <EditTaskModal
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        task={task}
        role={role}
      />
    </div>
  );
}
function MenuItem({
  icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  danger?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className={`
        w-full
        h-[40px]
        px-3

        rounded-[10px]

        flex items-center gap-3

        text-[13px]
        font-medium

        transition-all duration-150

        ${
          danger
            ? "text-[#E86060] hover:bg-[rgba(232,96,96,0.08)]"
            : "text-[#C7C1BA] hover:bg-[#171714]"
        }
      `}
    >
      <span className={danger ? "text-[#E86060]" : "text-[#8F8A83]"}>
        {icon}
      </span>

      <span>{label}</span>
    </button>
  );
}
