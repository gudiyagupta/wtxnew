import AdminLayout from "apps/seller/components/admin-layout/admin-layout";

export interface SettingsProps {}

export function Settings(props: SettingsProps) {
  return (
    <AdminLayout>
      <h1>Welcome to Settings!</h1>
    </AdminLayout>
  );
}

export default Settings;
