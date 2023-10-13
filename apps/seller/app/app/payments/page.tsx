import { AdminPageHeader } from "@wtx/shared/ui";
import AdminLayout from "apps/seller/components/admin-layout/admin-layout";

export interface PaymentsProps { }

export default function Payments(props: PaymentsProps) {
  return (
    <AdminLayout>
      <AdminPageHeader name='Payments' />
    </AdminLayout>
  );
}