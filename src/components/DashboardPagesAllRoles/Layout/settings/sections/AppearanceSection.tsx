"use client";

import { useTheme } from "next-themes";

export default function AppearanceSection() {
  const { theme, setTheme } = useTheme();

  const options = [
    { key: "dark", label: "Dark", sub: "Easy on the eyes" },
    { key: "light", label: "Light", sub: "Bright and clean" },
    { key: "system", label: "System", sub: "Follows your device" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-[16px] font-medium text-foreground mb-1">
          Appearance
        </h2>
        <p className="text-[13px] text-muted">Choose your preferred theme</p>
      </div>

      <div className="h-px" style={{ background: "#2e2e2e" }} />

      <div className="flex flex-col gap-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            onClick={() => setTheme(opt.key)}
            className="flex items-center justify-between px-4 py-3 rounded-xl text-left transition-colors"
            style={{
              background: theme === opt.key ? "#2a2a2a" : "transparent",
              border: `1px solid ${theme === opt.key ? "#333" : "#2e2e2e"}`,
            }}
          >
            <div>
              <p className="text-[13px] text-foreground">{opt.label}</p>
              <p className="text-[11px] text-muted">{opt.sub}</p>
            </div>
            <div
              className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
              style={{ borderColor: theme === opt.key ? "#8b7cf6" : "#444" }}
            >
              {theme === opt.key && (
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#8b7cf6" }}
                />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
