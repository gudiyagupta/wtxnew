/* eslint-disable-next-line */
import Layout from 'apps/buyer/components/layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Membership Program - WorldTradeX',
  description: '',
};

function MembershipProgram() {
  return (
    <Layout>
      <h1>Welcome to MembershipProgram!</h1>
    </Layout>

  );
}

export default MembershipProgram;
