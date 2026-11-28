import { Suspense } from "react";
import PageHeader from "../../../../components/Layout/PageHeader";
import ProjectsPage from "../../../../components/projects/projectPage";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  return (<><PageHeader /><Suspense fallback={null}><ProjectsPage slug={workspace} /></Suspense></>);
}