import AdminLayout from "apps/seller/components/admin-layout/admin-layout";

export interface CustomersProps { }

export function Customers(props: CustomersProps) {
  return (
    <AdminLayout>
      <h1>Welcome to Customers!</h1>
    </AdminLayout>
  );
}

export default Customers;