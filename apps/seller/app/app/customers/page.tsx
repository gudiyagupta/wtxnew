import { AdminPageHeader } from "@wtx/shared/ui";
import AdminLayout from "apps/seller/components/admin-layout/admin-layout";

export interface CustomersProps { }

export function Customers(props: CustomersProps) {
  return (
    <AdminLayout>
      <AdminPageHeader name='Customers' />
    </AdminLayout>
  );
}

export default Customers;