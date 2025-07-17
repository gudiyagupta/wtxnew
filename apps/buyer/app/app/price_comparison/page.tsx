import { Metadata } from 'next';
import PriceComparison from './index';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
  title: `Price Comparison - ${PAGE_TITLE}`,
  description: '',
};

const Dashboard: React.FC = () => {
  return (
    <>
      <PriceComparison />
    </>
  );
};

export default Dashboard;
