"use client";

import { STATUS_DOT } from "../Layout/header/Header.data";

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
      className="
        fixed
        inset-0
        bg-black/40
        backdrop-blur-sm
        flex
        items-start
        justify-center
        pt-32
        z-50
      "
    >
      <div
        className="
          w-[600px]
          rounded-2xl
          border
          border-default
          bg-[#141417]
          p-4
          shadow-2xl
        "
      >
        {/* TOP */}

        <div className="flex items-center gap-3">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, teams, employees..."
            className="
              flex-1
              h-[50px]
              rounded-xl
              border
              border-default
              bg-transparent
              px-4
              outline-none
            "
          />

          <button
            onClick={onClose}
            className="
              h-[40px]
              px-3
              rounded-lg
              border
              border-default
              cursor-pointer
              hover:bg-red-400
              text-sm
              text-gray-400
            "
          >
            ESC
          </button>
        </div>

        {/* RESULTS */}

        <div className="mt-4 flex flex-col gap-2">
          {results.map((item) => (
            <button
              key={item.id}
              className="
                flex
                items-center
                gap-3
                rounded-xl
                border
                border-default
                p-3
                hover:bg-[#141417]
                transition
              "
            >
              <div
                className="h-2 w-2 rounded-full"
                style={{
                  background: STATUS_DOT[item.status || ""] || "#999",
                }}
              />

              <div className="text-left">
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-gray-500">{item.subtitle}</p>
              </div>
            </button>
          ))}

          {results.length === 0 && !loading && (
            <p className="text-center text-sm text-gray-500 py-4">
              No results found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
