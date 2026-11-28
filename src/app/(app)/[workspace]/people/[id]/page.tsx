import PersonDetailPage from "../../../../../components/team/PersonDetailPage";

export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params;
  return <PersonDetailPage slug={workspace} id={id} />;
}