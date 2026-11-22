
import { Suspense } from "react";
import { auth } from "../../../../lib/auth/session";
import PageHeader from "../../../../components/Layout/PageHeader";
import PeopleView from "../../../../components/team/PeopleView";

export default async function PeoplePage({
  params,
}: {
  params: Promise<{ workspace: string }>;
}) {
  const { workspace } = await params;

  // Use Argus custom authentication
  const session = await auth();

  return (
    <>
      <PageHeader />

      <Suspense fallback={null}>
        <PeopleView
          slug={workspace}
          role={session?.user?.role}
        />
      </Suspense>
    </>
  );
}
