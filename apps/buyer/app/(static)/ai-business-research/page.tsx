import { Metadata } from 'next';
import AiBuisness from './AiBuisness';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `AI Business Research - WorldTradeX`,
  };
}

const page = () => {
  return <AiBuisness />;
};

export default page;
