import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import MainTabRfq from './maintab';
export const metadata: Metadata = {
  title: `RFQ - ${PAGE_TITLE}`,
  description: '',
};

const Dashboard = () => {
  return (
    <>
      <MainTabRfq />
    </>
  );
};

export default Dashboard;
