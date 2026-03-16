"use client";

import { useState } from "react";

export default function NotificationsSection() {
  const [sound, setSound] = useState(true);
  const [email, setEmail] = useState(true);

  const Toggle = ({
    value,
    onChange,
  }: {
    value: boolean;
    onChange: () => void;
  }) => (
    <button
      onClick={onChange}
      className="relative w-10 h-5 rounded-full transition-colors duration-200 shrink-0"
      style={{ background: value ? "#3aaa6e" : "#333" }}
    >
      <div
        className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-200"
        style={{
          background: "#fff",
          left: value ? "calc(100% - 18px)" : "2px",
        }}
      />
    </button>
  );

  const rows = [
    {
      label: "Sound notifications",
      sub: "Play sound when task is updated",
      value: sound,
      toggle: () => setSound(!sound),
    },
    {
      label: "Email notifications",
      sub: "Get emails for important updates",
      value: email,
      toggle: () => setEmail(!email),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-[16px] font-medium text-foreground mb-1">
          Notifications
        </h2>
        <p className="text-[13px] text-muted">Control how you get notified</p>
      </div>

      <div className="h-px" style={{ background: "#2e2e2e" }} />

      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between px-4 py-3 rounded-xl"
            style={{ background: "#242424" }}
          >
            <div>
              <p className="text-[13px] text-foreground">{row.label}</p>
              <p className="text-[11px] text-muted">{row.sub}</p>
            </div>
            <Toggle value={row.value} onChange={row.toggle} />
          </div>
        ))}
      </div>
    </div>
  );
}
