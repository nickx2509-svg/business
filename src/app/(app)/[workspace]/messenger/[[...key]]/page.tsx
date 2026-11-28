import { Suspense } from "react";
import PageHeader from "../../../../../components/Layout/PageHeader";
import MessengerApp from "../../../../../components/messenger/MessengerApp";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  return (<><PageHeader /><Suspense fallback={null}><MessengerApp slug={workspace} /></Suspense></>);
}