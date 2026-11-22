import { Suspense } from "react";
import { auth } from "../../../../lib/auth/session";
import PageHeader from "../../../../components/Layout/PageHeader";
import ProjectsPage from "../../../../components/projects/projectPage";


export default async function PeoplePage({
  params,
}: {
  params: Promise<{ workspace: string }>;
}) {
  const { workspace } = await params;
  
  const session = await auth();
  return (
    <>
      <PageHeader />
      <Suspense fallback={null}>
        <ProjectsPage  slug={workspace} />
      </Suspense>
    </>
  );
}