import { Metadata } from 'next';
import AiSource from './AiSource';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `AI Source - WorldTradeX`,
  };
}

const page = () => {
  return <AiSource />;
};

export default page;
