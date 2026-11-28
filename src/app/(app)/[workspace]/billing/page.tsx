// src/app/(app)/[workspace]/billing/page.tsx
import BillingPage from "../../../../components/billing/BillingPage";
export default async function Page({ params }: { params: Promise<{ workspace: string }> }) { return <BillingPage slug={(await params).workspace} />; }