import { Suspense } from "react";
import PageHeader from "../../../../components/Layout/PageHeader";
import TeamView from "../../../../components/team/TeamView";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  return (<><PageHeader /><Suspense fallback={null}><TeamView slug={workspace} /></Suspense></>);
}