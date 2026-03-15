"use client";

import { useInvites } from "@/hook/useInvites";
import InviteForm from "./InviteForm";
import PendingInviteList from "./PendingInviteList";

type Props = { name: string };

export default function AdminInvitesMain({ name }: Props) {
  const { invites, loading, error, refetch } = useInvites();

  const pending = invites.filter((i) => i.status === "PENDING");
  const accepted = invites.filter((i) => i.status === "ACCEPTED");
  const expired = invites.filter((i) => i.status === "EXPIRED");

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* header */}
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-foreground">Invites</h1>
        <p className="text-[13px] text-muted mt-1">
          Invite people to join your company
        </p>
      </div>

      {/* invite form */}
      <InviteForm onSuccess={refetch} />

      {/* pending list */}
      <div className="mt-8">
        {loading ? (
          <div className="flex items-center justify-center h-24">
            <p className="text-muted text-[13px]">Loading invites...</p>
          </div>
        ) : error ? (
          <p className="text-[13px]" style={{ color: "#c0504f" }}>
            {error}
          </p>
        ) : (
          <PendingInviteList
            pending={pending}
            accepted={accepted}
            expired={expired}
          />
        )}
      </div>
    </div>
  );
}
