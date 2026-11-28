import { auth } from "../../../../../lib/auth/session";
import MeetingExperience from "../../../../../components/meetings/MeetingExperience";

export const metadata = { title: "Meeting · ARGUS" };

export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params;
  const s = await auth(); // only used to show your name in the lobby; the API checks access

  return (
    <MeetingExperience
      slug={workspace}
      id={id}
      meName={s?.user?.name ?? "You"}
      meId={s?.user?.id ?? ""}
    />
  );
}