import PageHeader from "../../../../components/Layout/PageHeader";
import SettingsPage from "../../../../components/settings/SettingsPage";

export default async function Page({ params }: { params: Promise<{ workspace: string }> }) {
  return (<><PageHeader /><SettingsPage slug={(await params).workspace} /></>);
}