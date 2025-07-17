import { Metadata } from 'next';
import AiProduct from './AiProduct';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `AI Product - WorldTradeX`,
  };
}

const page = () => {
  return <AiProduct />;
};

export default page;
