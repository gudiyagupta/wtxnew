import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Training from './Training';

export const metadata: Metadata = {
  title: `Training Management - ${PAGE_TITLE}`,
  description: '',
};

const Dashboard = () => {
  return (
    <div className="mt-5">
      <Training />
    </div>
  );
};

export default Dashboard;
