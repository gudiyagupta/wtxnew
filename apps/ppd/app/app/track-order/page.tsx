import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import { Suspense } from 'react';
import TrackOrder from '.';

export const metadata: Metadata = {
  title: `Track Order - ${PAGE_TITLE}`,
  description: '',
};

// Suspense boundary: TrackOrder reads useSearchParams(), which without a
// boundary opts the whole page out of prerendering into client-side rendering.
const TrackingOrder = () => {
  return (
    <Suspense>
      <TrackOrder />
    </Suspense>
  );
};

export default TrackingOrder;
