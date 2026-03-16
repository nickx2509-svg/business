"use client";

import { useState } from "react";
import { useSettings } from "@/hook/useSettings";
import SettingsNav from "./SettingsNav";

import AccountSection from "./sections/AccountSection";
import AppearanceSection from "./sections/AppearanceSection";
import NotificationsSection from "./sections/NotificationsSection";
import BillingSection from "./sections/BillingSection";
import DangerSection from "./sections/DangerSection";
import ProfileSection from "./sections/ProfileSection";

type Props = {
  role: string;
  name: string;
};

export default function SettingsMain({ role, name }: Props) {
  const [active, setActive] = useState("profile");
  const { user, loading } = useSettings();

  const renderSection = () => {
    if (loading) {
      return (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-12 rounded-xl animate-pulse"
              style={{ background: "#242424" }}
            />
          ))}
        </div>
      );
    }

    switch (active) {
      case "profile":
        return <ProfileSection user={user} />;
      case "account":
        return <AccountSection user={user} />;
      case "appearance":
        return <AppearanceSection />;
      case "notifications":
        return <NotificationsSection />;
      case "billing":
        return <BillingSection />;
      case "danger":
        return <DangerSection />;
      default:
        return <ProfileSection user={user} />;
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-foreground">Settings</h1>
        <p className="text-[13px] text-muted mt-1">
          Manage your account, {name}
        </p>
      </div>

      <div className="flex gap-8">
        <SettingsNav active={active} role={role} onChange={setActive} />

        <div className="flex-1 min-w-0">{renderSection()}</div>
      </div>
    </div>
  );
}
