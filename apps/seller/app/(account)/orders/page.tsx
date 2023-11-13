import { AdminPageHeader } from '@wtx/shared/ui'
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout'
import OrderList from 'apps/seller/components/order-list/orderList'
import { Metadata } from 'next';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
    title: `Review Orders - ${PAGE_TITLE}`,
    description: '',
};

export default function Orders() {
  return (
    <AdminLayout>
      <AdminPageHeader name='Orders' />
    <OrderList/>
    </AdminLayout>
  )
}
