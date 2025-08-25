import { Metadata } from 'next';
import ResetPassword from './reset-password';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Reset Password - World TradeX`,
  };
}

const Settings = () => {
  return (
    <>
      <ResetPassword />
    </>
  );
};

export default Settings;
