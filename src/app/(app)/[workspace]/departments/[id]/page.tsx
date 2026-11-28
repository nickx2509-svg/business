// src/app/(app)/[workspace]/departments/[id]/page.tsx
import DepartmentDetailPage from "../../../../../components/departments/DepartmentDetailPage";
export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) { const { workspace, id } = await params; return <DepartmentDetailPage slug={workspace} id={id} />; }