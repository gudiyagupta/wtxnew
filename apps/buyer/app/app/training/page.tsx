import { Metadata } from 'next';
import Training from './Training';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Training Management - WorldTradeX`,
  };
}

const page = () => {
  return <Training />;
};

export default page;
