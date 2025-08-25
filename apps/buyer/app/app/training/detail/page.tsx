import { Metadata } from 'next';
import Detail from './Detail';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Training Resources - World TradeX`,
  };
}

const page = () => {
  return <Detail />;
};

export default page;
