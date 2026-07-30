import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import { Suspense } from 'react';
import Detail from './Detail';

export const metadata: Metadata = {
  title: `Training Management - ${PAGE_TITLE}`,
  description: '',
};

// Suspense boundary: Detail reads useSearchParams(), which without a boundary
// opts the whole page out of prerendering into client-side rendering.
const Dashboard = () => {
  return (
    <div className="mt-5">
      <Suspense>
        <Detail />
      </Suspense>
    </div>
  );
};

export default Dashboard;
