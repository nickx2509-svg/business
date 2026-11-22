import { Suspense } from "react";
import { auth } from "../../../../lib/auth/session";
import PageHeader from "../../../../components/Layout/PageHeader";
import MessengerView from "../../../../components/messenger/MessengerView";

export default async function MessengerPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  const session = await auth(); // only to know who "you" are; the API decides everything else
  return (
    <>
      <PageHeader />
      <Suspense fallback={null}>
        <MessengerView slug={workspace} meId={session?.user?.id ?? ""} meName={session?.user?.name ?? "You"} />
      </Suspense>
    </>
  );
}