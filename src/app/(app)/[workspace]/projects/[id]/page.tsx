import ProjectDetailPage from "../../../../../components/projects/ProjectDetail";

export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params;
  return <ProjectDetailPage slug={workspace} id={id} />;
}