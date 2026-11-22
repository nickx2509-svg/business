"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
const KEY = "argus-theme";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

function apply(theme: Theme) {
  const dark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export default function ThemeSetting() {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY) as Theme | null;
      if (saved) setTheme(saved);
    } catch {}
  }, []);

  const choose = (t: Theme) => {
    setTheme(t);
    try {
      localStorage.setItem(KEY, t);
    } catch {}
    apply(t);
  };

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-[14px] font-medium text-fg">Appearance</p>
        <p className="text-sm text-fg-muted">Choose how ARGUS looks on this device.</p>
      </div>
      <div role="radiogroup" aria-label="Theme" className="flex rounded-md bg-inset p-0.5">
        {OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={theme === value}
            onClick={() => choose(value)}
            className={`h-7 rounded-[5px] px-3 text-sm transition-colors duration-100 ${
              theme === value
                ? "bg-raised font-medium text-fg shadow-[0_0_0_1px_var(--line-strong)]"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}