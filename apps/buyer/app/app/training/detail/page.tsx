import { Metadata } from 'next';
import Detail from './Detail';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Training Resources - WorldTradeX`,
  };
}

const page = () => {
  return <Detail />;
};

export default page;
