import { auth } from "../../../../../lib/auth/session";
import MeetingExperience from "../../../../../components/meetings/MeetingExperience";

export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params;
  const session = await auth();
  return <MeetingExperience slug={workspace} id={id} meName={session?.user?.name ?? "You"} />;
}