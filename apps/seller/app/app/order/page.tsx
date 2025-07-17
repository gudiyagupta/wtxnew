import { PAGE_TITLE } from '@wtx/helper';
import { AdminPageHeader } from '@wtx/shared/ui';
import { Metadata } from 'next';
import OrderList from './order-list';

export const metadata: Metadata = {
  title: `Orders - ${PAGE_TITLE}`,
  description: '',
};

export default function Orders() {
  return (
    <>
      <AdminPageHeader name="Orders" />
      <OrderList />
    </>
  );
}
