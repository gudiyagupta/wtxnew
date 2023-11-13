import { AdminPageHeader } from '@wtx/shared/ui'
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout'
import OrderList from 'apps/seller/components/order-list/orderList'

export default function Orders() {
  return (
    <AdminLayout>
      <AdminPageHeader name='Orders' />
    <OrderList/>
    </AdminLayout>
  )
}
