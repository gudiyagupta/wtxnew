// third party
import { Metadata } from 'next';
import { Suspense } from 'react';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import DisputeList from './dispute-list';

export const metadata: Metadata = {
  title: `Disputes - ${PAGE_TITLE}`,
  description: '',
};
const page = () => {
  return (
    <>
      <Suspense>
        <DisputeList />
      </Suspense>
    </>
  );
};

export default page;
