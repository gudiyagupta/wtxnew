import { Metadata } from 'next';
import Training from './Training';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Training Resources - World TradeX`,
  };
}

const page = () => {
  return <Training />;
};

export default page;
