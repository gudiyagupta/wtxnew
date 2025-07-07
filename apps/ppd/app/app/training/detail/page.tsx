import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Detail from './Detail';

export const metadata: Metadata = {
  title: `Training Management - ${PAGE_TITLE}`,
  description: '',
};

const Dashboard = () => {
  return (
    <div className="mt-5">
      <Detail />
    </div>
  );
};

export default Dashboard;
