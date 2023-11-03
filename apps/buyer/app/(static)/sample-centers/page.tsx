/* eslint-disable-next-line */
import Layout from 'apps/buyer/components/layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sample Centers - WorldTradeX',
  description: '',
};

function SampleCenters() {
  return (
    <div>
      <Layout>
      <h1>Welcome to SampleCenters!</h1>
      </Layout>
     
    </div>
  );
}

export default SampleCenters;
