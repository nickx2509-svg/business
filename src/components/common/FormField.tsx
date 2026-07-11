// components/common/FormField.tsx

import React from "react";

function FieldWrapper({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <label className="mb-1 block text-xs text-[#95BAE5]">{label}</label>
      {children}
      {error && <p className="mt-1 text-[11px] text-[#D97757]">{error}</p>}
    </div>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  error,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
}) {
  return (
    <FieldWrapper label={label} error={error}>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-[#3a3937] bg-[#1f1e1d] px-2.5 py-1.5 text-xs text-gray-200 outline-none focus:border-[#95BAE5]"
      />
    </FieldWrapper>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  error,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <FieldWrapper label={label} error={error}>
      <textarea
        value={value ?? ""}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none rounded border border-[#3a3937] bg-[#1f1e1d] px-2.5 py-1.5 text-xs text-gray-200 outline-none focus:border-[#95BAE5] placeholder:text-gray-500"
      />
    </FieldWrapper>
  );
}
interface SelectOption {
  id: string;
  label: string;
}

export function SingleSelect({
  label,
  value,
  onChange,
  options,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  error?: string;
}) {
  // Defensive: drop any option that's missing id/label, so we never render
  // a broken <option> or crash on .toLowerCase() / missing key downstream.
  const safeOptions = (options ?? []).filter(
    (o): o is SelectOption =>
      !!o && typeof o.id === "string" && typeof o.label === "string",
  );

  return (
    <FieldWrapper label={label} error={error}>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded border border-[#3a3937] bg-[#1f1e1d] px-2.5 py-1.5 text-xs text-gray-200 outline-none focus:border-[#95BAE5]"
      >
        <option value="">Select...</option>
        {safeOptions.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}
