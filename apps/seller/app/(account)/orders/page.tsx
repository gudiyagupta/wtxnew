import { AdminPageHeader } from '@wtx/shared/ui'
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout'

import { Metadata } from 'next';
import { PAGE_TITLE } from '@wtx/helper';
import OrderList from './orderList';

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
