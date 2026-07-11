// components/modals/SearchModal.tsx

"use client";

import { Search, X, CornerDownLeft } from "lucide-react";

const POPUP_BG = "#383735";
const POPUP_BORDER = "#51504E";
const INPUT_BG = "#2A2926";
const TEXT_PRIMARY = "#EDEAE2";
const TEXT_SECONDARY = "#A6A197";
const TEXT_MUTED = "#6E6A62";
const ICON_MUTED = "#928D83";
const HOVER_BG = "rgba(255,255,255,0.05)";

const STATUS_DOT: Record<string, string> = {
  ACTIVE: "#6FA383",
  IN_FOCUS: "#9EC4F2",
  BLOCKED: "#B0615B",
  QUEUED: "#928D83",
  VERIFIED: "#6FA383",
};

type SearchModalProps = {
  open: boolean;
  onClose: () => void;
  query: string;
  setQuery: (value: string) => void;
  results: any[];
  loading: boolean;
};

export default function SearchModal({
  open,
  onClose,
  query,
  setQuery,
  results,
  loading,
}: SearchModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-[2px] flex items-start justify-center pt-32 z-[9998]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[600px] rounded-[16px] p-4 shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
        style={{ background: POPUP_BG, border: `1px solid ${POPUP_BORDER}` }}
      >
        {/* TOP — input */}
        <div className="flex items-center gap-3">
          <div
            className="flex-1 h-[50px] rounded-[12px] px-4 flex items-center gap-2.5"
            style={{
              background: INPUT_BG,
              border: `1px solid ${POPUP_BORDER}`,
            }}
          >
            <Search
              size={16}
              style={{ color: ICON_MUTED }}
              className="shrink-0"
            />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks, teams, employees..."
              className="flex-1 bg-transparent outline-none text-[14px]"
              style={{ color: TEXT_PRIMARY }}
            />
          </div>

          <button
            onClick={onClose}
            className="h-[40px] px-3 rounded-[10px] text-[11px] font-medium transition-colors duration-150"
            style={{
              border: `1px solid ${POPUP_BORDER}`,
              color: TEXT_SECONDARY,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = HOVER_BG)}
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            ESC
          </button>
        </div>

        {/* RESULTS */}
        <div className="mt-3 flex flex-col gap-1 max-h-[400px] overflow-y-auto">
          {loading && (
            <p
              className="text-center text-[12px] py-6"
              style={{ color: TEXT_MUTED }}
            >
              Searching...
            </p>
          )}

          {!loading &&
            results.map((item) => (
              <button
                key={item.id}
                className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 transition-colors duration-100 text-left"
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = HOVER_BG)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <div
                  className="h-[6px] w-[6px] rounded-full shrink-0"
                  style={{
                    background: STATUS_DOT[item.status || ""] || ICON_MUTED,
                  }}
                />
                <div className="text-left min-w-0">
                  <p
                    className="text-[13px] font-medium truncate"
                    style={{ color: TEXT_PRIMARY }}
                  >
                    {item.title}
                  </p>
                  <p
                    className="text-[11.5px] truncate"
                    style={{ color: TEXT_MUTED }}
                  >
                    {item.subtitle}
                  </p>
                </div>
              </button>
            ))}

          {!loading && results.length === 0 && (
            <p
              className="text-center text-[12px] py-8"
              style={{ color: TEXT_MUTED }}
            >
              No results found
            </p>
          )}
        </div>

        {/* FOOTER — key hints, matches the sidebar's ⌘. hint convention */}
        <div
          className="mt-3 pt-3 flex items-center gap-4 text-[11px]"
          style={{ borderTop: `1px solid ${POPUP_BORDER}`, color: TEXT_MUTED }}
        >
          <span className="flex items-center gap-1.5">
            <CornerDownLeft size={11} /> to select
          </span>
          <span className="flex items-center gap-1.5">
            <X size={11} /> esc to close
          </span>
        </div>
      </div>
    </div>
  );
}
