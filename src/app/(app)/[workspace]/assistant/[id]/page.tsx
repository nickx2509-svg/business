import { auth } from "../../../../../lib/auth/session";
import PageHeader from "../../../../../components/Layout/PageHeader";
import AssistantView from "../../../../../components/assistant/AssistantView";

export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params;
  const s = await auth();
  return (<><PageHeader /><AssistantView key={id} slug={workspace} chatId={id} meName={s?.user?.name ?? "there"} role={s?.user?.role} /></>);
}