import { Metadata } from 'next';
import Chat from './chat';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Chat - Messages - World TradeX`,
  };
}

export default function Messages() {
  return <Chat />;
}
