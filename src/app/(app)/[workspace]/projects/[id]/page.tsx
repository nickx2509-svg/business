import PageHeader from "../../../../../components/Layout/PageHeader";
import ProjectDetail from "../../../../../components/projects/ProjectDetail";
import { auth } from "../../../../../lib/auth/session";
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ workspace: string; id: string }>;
}) {
  const { workspace, id } = await params;
  const session = await auth();

  return (
    <>
      <PageHeader detail />
      <ProjectDetail
        slug={workspace}
        projectId={id}
        userName={session?.user?.name ?? "You"}
        role={session?.user?.role}
      />
    </>
  );
}