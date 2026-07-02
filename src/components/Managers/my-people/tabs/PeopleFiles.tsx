// PeopleFiles.tsx
"use client";

import React from "react";
import {
  FileImage,
  FileText,
  FileSpreadsheet,
  Download,
  Eye,
  Trash2,
  Upload,
  Search,
} from "lucide-react";

const files = [
  {
    id: 1,
    name: "Dashboard-Proof.png",
    type: "Image",
    size: "2.4 MB",
    uploaded: "Today • 10:42 AM",
    task: "Build Manager Dashboard",
  },
  {
    id: 2,
    name: "Sprint-Report.pdf",
    type: "PDF",
    size: "860 KB",
    uploaded: "Yesterday",
    task: "Sprint Planning",
  },
  {
    id: 3,
    name: "Task-Export.xlsx",
    type: "Spreadsheet",
    size: "1.3 MB",
    uploaded: "3 days ago",
    task: "Operations Review",
  },
];

function icon(type: string) {
  if (type === "Image")
    return <FileImage size={18} className="text-[#8ABEF5]" />;
  if (type === "Spreadsheet")
    return <FileSpreadsheet size={18} className="text-[#73D29F]" />;
  return <FileText size={18} className="text-[#E6BE72]" />;
}

export default function PeopleFiles() {
  return (
    <div className="space-y-6">
      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-[22px] text-[#F5F3EF]">
              Employee Files
            </h2>
            <p className="mt-2 text-[13px] text-[#7B766F] font-sans">
              Proof uploads, documents and work attachments.
            </p>
          </div>

          <button className="h-[42px] px-4 rounded-[12px] border border-[rgba(109,178,248,.18)] bg-[rgba(109,178,248,.10)] text-[#8ABEF5] flex items-center gap-2 hover:bg-[rgba(109,178,248,.14)]">
            <Upload size={15} />
            Upload File
          </button>
        </div>
      </div>

      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2A2A27] flex items-center gap-3">
          <Search size={15} className="text-[#7B766F]" />
          <input
            placeholder="Search files..."
            className="flex-1 bg-transparent outline-none text-[#F5F3EF] placeholder:text-[#66625D]"
          />
        </div>

        {files.map((file) => (
          <div
            key={file.id}
            className="px-6 py-5 border-b last:border-b-0 border-[#2A2A27] hover:bg-[#232320] transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-[12px] border border-[#343431] bg-[#262624] flex items-center justify-center">
                  {icon(file.type)}
                </div>

                <div>
                  <h3 className="text-[15px] font-semibold text-[#F5F3EF]">
                    {file.name}
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-2 text-[12px] text-[#7D7872]">
                    <span>{file.type}</span>
                    <span>•</span>
                    <span>{file.size}</span>
                    <span>•</span>
                    <span>{file.uploaded}</span>
                    <span>•</span>
                    <span>{file.task}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="w-10 h-10 rounded-[12px] border border-[#343431] bg-[#262624] hover:bg-[#30302D] flex items-center justify-center">
                  <Eye size={16} className="text-[#B7B2AB]" />
                </button>

                <button className="w-10 h-10 rounded-[12px] border border-[#343431] bg-[#262624] hover:bg-[#30302D] flex items-center justify-center">
                  <Download size={16} className="text-[#8ABEF5]" />
                </button>

                <button className="w-10 h-10 rounded-[12px] border border-[#343431] bg-[#262624] hover:bg-[#30302D] flex items-center justify-center">
                  <Trash2 size={16} className="text-[#B9B2AA]" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
