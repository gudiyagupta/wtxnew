import { Metadata } from 'next';
import Detail from './Detail';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Training Management - WorldTradeX`,
  };
}

const page = () => {
  return <Detail />;
};

export default page;
