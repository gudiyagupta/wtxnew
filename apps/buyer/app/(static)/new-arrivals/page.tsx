/* eslint-disable-next-line */
import Layout from 'apps/buyer/components/layout/layout';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'New Arrivals - WorldTradeX',
  description: '',
};


function NewArrivals() {
  return (
    <Layout>
       <h1>Welcome to NewArrivals!</h1>
    </Layout>
     
   
  );
}

export default NewArrivals;
