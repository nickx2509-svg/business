type NavItem = {
  key: string;
  label: string;
  adminOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { key: "profile", label: "Profile" },
  { key: "account", label: "Account" },
  { key: "appearance", label: "Appearance" },
  { key: "notifications", label: "Notifications" },
  { key: "billing", label: "Billing", adminOnly: true },
  { key: "danger", label: "Danger Zone", adminOnly: true },
];

type Props = {
  active: string;
  role: string;
  onChange: (key: string) => void;
};

export default function SettingsNav({ active, role, onChange }: Props) {
  const visible = NAV_ITEMS.filter(
    (item) => !item.adminOnly || role === "ADMIN",
  );

  return (
    <div className="flex flex-col gap-1 w-48 shrink-0">
      {visible.map((item) => (
        <button
          key={item.key}
          onClick={() => onChange(item.key)}
          className="text-left px-3 py-2 rounded-lg text-[13px] transition-colors duration-150"
          style={{
            background: active === item.key ? "#2a2a2a" : "transparent",
            color:
              active === item.key
                ? "#ececec"
                : item.key === "danger"
                  ? "#c0504f"
                  : "#9b9b9b",
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
