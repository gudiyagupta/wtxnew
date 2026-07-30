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
// Suspense boundary: DisputeList reads useSearchParams(), which without a
// boundary opts the whole page out of prerendering into client-side rendering.
const page = () => {
  return (
    <Suspense>
      <DisputeList />
    </Suspense>
  );
};

export default page;
