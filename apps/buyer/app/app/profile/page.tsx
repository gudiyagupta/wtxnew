import { Metadata } from 'next';
import BuyerProfile from './my-profile';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Buyer Profile - World TradeX`,
  };
}

function Profile() {
  return <BuyerProfile />;
}

export default Profile;
