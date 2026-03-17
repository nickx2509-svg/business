// components/layout/Header.tsx
import NotificationBell from "./NotificationBell";

export default function Header() {
  return (
    <header
      className="h-[60px] flex items-center justify-end px-6 shrink-0"
      style={{
        borderBottom: "1px solid #2e2e2e",
        background: "#212121",
      }}
    >
      <NotificationBell />
    </header>
  );
}
