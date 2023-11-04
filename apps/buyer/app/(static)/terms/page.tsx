import TermsAndConditions from 'libs/shared/ui/src/lib/terms/termsAndConditions';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms - WorldTradeX',
  description: '',
};
function Terms() {
  return (
    <>
      <TermsAndConditions />
    </>
  );
}

export default Terms;
