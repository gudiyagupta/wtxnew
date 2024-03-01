import { Metadata } from "next";
import BuyerProfile from "./dashboard";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Dashboard - WorldTradeX`,
  }
}


function Profile() {
  return (
    <BuyerProfile />
  );
}

export default Profile;

