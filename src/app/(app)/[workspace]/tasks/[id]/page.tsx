import TaskDetailPage from "../../../../../components/tasks/TaskDetailPage";

export default async function Page({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params;
  return <TaskDetailPage slug={workspace} id={id} />;
}