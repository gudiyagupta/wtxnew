import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import DashboardControl from './dashboard-control';

export const metadata: Metadata = {
  title: `RFQ - ${PAGE_TITLE}`,
  description: '',
};

const Dashboard = () => {
  return (
    <>
      {/* <AdminPageHeader /> */}
      <DashboardControl />
    </>
  );
};

export default Dashboard;
