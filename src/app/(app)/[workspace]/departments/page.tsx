import { Suspense } from "react";
import PageHeader from "../../../../components/Layout/PageHeader";
import DepartmentsView from "../../../../components/departments/DepartmentsView";

export default async function DepartmentsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  return (
    <>
      <PageHeader />
      <Suspense fallback={null}>
        <DepartmentsView slug={workspace} />
      </Suspense>
    </>
  );
}