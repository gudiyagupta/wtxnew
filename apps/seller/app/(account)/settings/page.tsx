import { AdminPageHeader } from "@wtx/shared/ui";
import AdminLayout from "apps/seller/components/admin-layout/admin-layout";

export interface SettingsProps {}

export default function Settings(props: SettingsProps) {
  return (
    <AdminLayout>
      <AdminPageHeader name='Settings' />
    </AdminLayout>
  );
}