import { Suspense } from "react";
import PageHeader from "../../../components/Layout/PageHeader";
import HomePage from "../../../components/home/HomePage";

export default async function WorkspaceHomePage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  return (
    <>
      <PageHeader />
      <Suspense fallback={null}><HomePage slug={workspace} /></Suspense>
    </>
  );
}