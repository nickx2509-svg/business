import { auth } from "../../../../lib/auth/session";
import PageHeader from "../../../../components/Layout/PageHeader";
import AssistantView from "../../../../components/assistant/AssistantView";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  const s = await auth(); // only to show the greeting. The API enforces everything.
  return (<><PageHeader /><AssistantView slug={workspace} chatId={null} meName={s?.user?.name ?? "there"} role={s?.user?.role} /></>);
}