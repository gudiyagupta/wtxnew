import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
// import OnboardingPage from './OnboardingPage';
import OnboardingControl from './onboarding-variant';

export const metadata: Metadata = {
    title: `Seller Onboarding - ${PAGE_TITLE}`,
    description: '',
};

const SellerOnboarding = () => {
    return (
        <>
            <OnboardingControl />
            {/* <OnboardingPage /> */}
        </>
    );
}

export default SellerOnboarding;