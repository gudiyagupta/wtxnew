/* eslint-disable-next-line */
import Layout from 'apps/buyer/components/layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Industry Reports - WorldTradeX',
  description: '',
};
function IndustryReports() {
  return (
    <div>
      <Layout>
        <h1>Welcome to IndustryReports!</h1>
      </Layout>

    </div>
  );
}

export default IndustryReports;
