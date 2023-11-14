import { PAGE_TITLE } from '@wtx/helper';
import { AdminPageHeader } from '@wtx/shared/ui';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Payments - ${PAGE_TITLE}`,
  description: '',
};

export default function Page() {
  return (
    <>
      <AdminPageHeader name='Payments' />
      <h4>Coming Soon in 2024</h4>
    </>
  )
}