// src/app/(app)/[workspace]/departments/page.tsx
import PageHeader from "../../../../components/Layout/PageHeader";
import DepartmentsPage from "../../../../components/departments/DepartmentsPage";
export default async function Page({ params }: { params: Promise<{ workspace: string }> }) { return (<><PageHeader /><DepartmentsPage slug={(await params).workspace} /></>); }