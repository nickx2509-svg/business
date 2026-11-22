import { auth } from "../../../../lib/auth/session";
import PageHeader from "../../../../components/Layout/PageHeader";
import MeetingsPage from "../../../../components/meetings/MeetingsPage";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  const session = await auth();
  return (<><PageHeader /><MeetingsPage slug={workspace} meName={session?.user?.name ?? "You"} /></>);
}