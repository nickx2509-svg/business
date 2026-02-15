import { auth } from "@/auth";
import TaskPageProp from "@/components/DashboardProps/TaskPageProp";
import { redirect } from "next/navigation";

const Tasks = async () => {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/login");
  }
  const role = session.user.role;
  return <TaskPageProp role={role} />;
};
export default Tasks;
