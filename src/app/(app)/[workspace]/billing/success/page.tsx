// src/app/(app)/[workspace]/billing/success/page.tsx
import SuccessPage from "../../../../../components/billing/SuccessPage";
export default async function Page({ params }: { params: Promise<{ workspace: string }> }) { return <SuccessPage slug={(await params).workspace} />; }