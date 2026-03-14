import { auth } from "@/auth";
import { redirect } from "next/navigation";
import MyDayMain from "@/components/DashboardPagesAllRoles/Employee/my-day/MyDayMain";

export default async function MyDay() {
  const session = await auth();

  if (!session?.user) redirect("/auth/login");
  if (!session?.user?.companyId) redirect("/auth/onboarding");
  if (session.user.role !== "EMPLOYEE") redirect("/dashboard");

  return <MyDayMain name={session.user.name ?? "User"} />;
}
