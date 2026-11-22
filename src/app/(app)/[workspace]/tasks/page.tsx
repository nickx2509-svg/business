import { Suspense } from "react";
import { auth } from "../../../../lib/auth/session";
import PageHeader from "../../../../components/Layout/PageHeader";
import TasksPage from "../../../../components/tasks/TasksPage";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  const session = await auth();
  return (<><PageHeader /><Suspense fallback={null}><TasksPage slug={workspace} meName={session?.user?.name ?? "You"} /></Suspense></>);
}