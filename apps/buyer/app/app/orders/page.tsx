import { Metadata } from 'next';
import OrderHistoryTab from '.';
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `My Orders - WorldTradeX`,
  };
}

const page = () => {
  return <OrderHistoryTab />;
};

export default page;
