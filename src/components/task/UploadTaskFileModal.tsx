"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Upload, FileText, X, Loader2, CheckCircle2 } from "lucide-react";

import { useTaskFiles } from "../../hook/task/useTaskFiles";

type Props = {
  open: boolean;
  onClose: () => void;
  taskId: string;
  onUploaded: () => void;
};

function formatSize(bytes: number) {
  if (!bytes) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadTaskFileModal({
  open,
  onClose,
  taskId,
  onUploaded,
}: Props) {
  const { uploadFile, loading } = useTaskFiles();

  const [file, setFile] = useState<File | null>(null);

  async function handleUpload() {
    try {
      if (!file) return;

      await uploadFile(taskId, file);

      setFile(null);

      onUploaded();

      onClose();
    } catch (error) {
      console.log(error);
    }
  }

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{
          opacity: 0,
        }}
        animate={{
          opacity: 1,
        }}
        exit={{
          opacity: 0,
        }}
        className="
          fixed
          inset-0
          z-[999]
          bg-black/50
          backdrop-blur-sm

          flex
          items-center
          justify-center
        "
        onClick={onClose}
      >
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.95,
            y: 20,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            scale: 0.95,
            y: 20,
          }}
          transition={{
            duration: 0.2,
          }}
          onClick={(e) => e.stopPropagation()}
          className="
            w-full
            max-w-[620px]

            rounded-[28px]

            border border-[#343431]

            bg-[#232320]

            shadow-2xl

            overflow-hidden
          "
        >
          {/* HEADER */}

          <div
            className="
              px-6
              py-5

              border-b border-[#343431]

              flex items-center justify-between
            "
          >
            <div>
              <p
                className="
                  text-[11px]
                  uppercase
                  tracking-[0.12em]

                  text-[#6DB2F8]

                  font-semibold
                "
              >
                Task Files
              </p>

              <h2
                className="
                  mt-2

                  text-[22px]
                  font-semibold

                  text-[#F5F3EF]
                "
              >
                Upload Resource
              </h2>
            </div>

            <button
              onClick={onClose}
              className="
                w-[38px]
                h-[38px]

                rounded-[12px]

                bg-[#2A2A27]

                border border-[#343431]

                flex items-center justify-center

                hover:bg-[#31312E]

                transition-all
              "
            >
              <X size={16} className="text-[#A39D95]" />
            </button>
          </div>

          {/* BODY */}

          <div className="p-6">
            <div
              className="
                rounded-[24px]

                border-2
                border-dashed
                border-[#3A3A36]

                bg-[#262624]

                p-8

                flex
                flex-col
                items-center
                justify-center

                text-center
              "
            >
              <div
                className="
                  w-[70px]
                  h-[70px]

                  rounded-full

                  bg-[rgba(109,178,248,0.12)]

                  border border-[rgba(109,178,248,0.20)]

                  flex items-center justify-center
                "
              >
                <Upload size={26} className="text-[#6DB2F8]" />
              </div>

              <h3
                className="
                  mt-5

                  text-[16px]
                  font-semibold

                  text-[#F5F3EF]
                "
              >
                Upload Task Resource
              </h3>

              <p
                className="
                  mt-2

                  text-[13px]

                  text-[#8A847D]
                "
              >
                PDF, PNG, JPG, ZIP, DOCX, XLSX
              </p>

              <input
                type="file"
                className="hidden"
                id="task-file-upload"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null);
                }}
              />

              <label
                htmlFor="task-file-upload"
                className="
                  mt-5

                  h-[42px]
                  px-5

                  rounded-[14px]

                  bg-[#2D2D2A]

                  border border-[#383834]

                  flex items-center

                  text-[13px]
                  font-medium

                  text-[#F5F3EF]

                  cursor-pointer

                  hover:bg-[#343431]

                  transition-all
                "
              >
                Choose File
              </label>
            </div>

            {/* FILE PREVIEW */}

            {file && (
              <div
                className="
                  mt-5

                  rounded-[18px]

                  border border-[#343431]

                  bg-[#262624]

                  p-4

                  flex items-center justify-between
                "
              >
                <div className="flex items-center gap-3">
                  <div
                    className="
                      w-[46px]
                      h-[46px]

                      rounded-[14px]

                      bg-[#2D2D2A]

                      border border-[#383834]

                      flex items-center justify-center
                    "
                  >
                    <FileText size={18} className="text-[#6DB2F8]" />
                  </div>

                  <div>
                    <p className="text-[14px] text-[#F5F3EF] font-medium">
                      {file.name}
                    </p>

                    <p className="text-[12px] text-[#8A847D] mt-1">
                      {formatSize(file.size)}
                    </p>
                  </div>
                </div>

                <CheckCircle2 size={18} className="text-[#52C48A]" />
              </div>
            )}

            {/* ACTIONS */}

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={onClose}
                className="
                  h-[46px]
                  px-5

                  rounded-[14px]

                  bg-[#2A2A27]

                  border border-[#343431]

                  text-[#B5AEA6]

                  hover:bg-[#31312E]

                  transition-all
                "
              >
                Cancel
              </button>

              <button
                disabled={!file || loading}
                onClick={handleUpload}
                className="
                  h-[46px]
                  px-5

                  rounded-[14px]

                  bg-[#6DB2F8]

                  text-white

                  font-medium

                  flex items-center gap-2

                  disabled:opacity-50

                  hover:scale-[1.02]

                  transition-all
                "
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Upload File
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
