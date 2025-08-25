import { Metadata } from 'next';
import AiSource from './AiSource';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `AI Source - World TradeX`,
  };
}

const page = () => {
  return <AiSource />;
};

export default page;
