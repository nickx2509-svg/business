import PageHeader from "../../../../components/Layout/PageHeader";
import NotificationsPage from "../../../../components/notifications/NotificationsPage";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params;
  return (
    <>
      <PageHeader />
      <NotificationsPage slug={workspace} />
    </>
  );
}