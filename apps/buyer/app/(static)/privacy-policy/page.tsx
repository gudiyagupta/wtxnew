import PrivacyPolacyPage from 'libs/shared/ui/src/lib/privacyPolicy/privacyPolacy';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - WorldTradeX',
  description: '',
};
function PrivacyPolicy() {
  return (
    <>
      <PrivacyPolacyPage />
    </>
  );
}

export default PrivacyPolicy;