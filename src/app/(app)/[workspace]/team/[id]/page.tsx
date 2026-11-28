import TeamDetailPage from "../../../../../components/team/TeamDetailPage";

export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params;
  return <TeamDetailPage slug={workspace} id={id} />;
}