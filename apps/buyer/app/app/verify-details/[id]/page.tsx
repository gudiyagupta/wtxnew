import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import DashboardControl from './index';

export const metadata: Metadata = {
  title: `Verify Shipment Details - ${PAGE_TITLE}`,
  description: '',
};

const Dashboard = () => {
  return (
    <>
      <DashboardControl />
    </>
  );
};

export default Dashboard;
