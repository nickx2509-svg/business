// src/app/(app)/[workspace]/billing/checkout/page.tsx
import { Suspense } from "react";
import CheckoutPage from "../../../../../components/billing/CheckoutPage";
export default async function Page({ params }: { params: Promise<{ workspace: string }> }) { return <Suspense fallback={null}><CheckoutPage slug={(await params).workspace} /></Suspense>; }