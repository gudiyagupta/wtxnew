// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import OnboardingPage from './OnboardingPage';

export const metadata: Metadata = {
  title: `Seller Onboarding - ${PAGE_TITLE}`,
  description: '',
};

const SellerOnboarding = () => {
  return (
    <div style={{width:"100vw",height:"100vh",overflow:"hidden"}}>
      <OnboardingPage />
    </div>
  );
};

export default SellerOnboarding;
