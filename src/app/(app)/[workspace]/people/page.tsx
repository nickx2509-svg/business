import { Suspense } from "react";
import { auth } from "../../../../lib/auth/session";
import PageHeader from "../../../../components/Layout/PageHeader";
import PeoplePage from "../../../../components/team/PeoplePage";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  const session = await auth(); // only a UI hint. The API enforces everything.
  return (<><PageHeader /><Suspense fallback={null}><PeoplePage slug={workspace} role={session?.user?.role} /></Suspense></>);
}