import { PAGE_TITLE } from '@wtx/helper';
import { AdminPageHeader } from '@wtx/shared/ui';
import { Metadata } from 'next';
import PaymentList from './payment-list';

export const metadata: Metadata = {
  title: `Payments - ${PAGE_TITLE}`,
  description: '',
};

export default function Page() {
  return (
    <>
      <AdminPageHeader name="Payment Details" />
      <PaymentList />
    </>
  );
}
