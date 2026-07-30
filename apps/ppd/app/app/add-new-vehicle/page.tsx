import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import { Suspense } from 'react';
import DashboardControl from './index';

export const metadata: Metadata = {
  title: `Add New Vehicle - ${PAGE_TITLE}`,
  description: '',
};

// Suspense boundary: DashboardControl reads useSearchParams(), which without a
// boundary opts the whole page out of prerendering into client-side rendering.
const Dashboard = () => {
  return (
    <Suspense>
      {/* <AdminPageHeader /> */}
      <DashboardControl />
    </Suspense>
  );
};

export default Dashboard;
