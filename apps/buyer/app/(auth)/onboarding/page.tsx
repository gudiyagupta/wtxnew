import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import OnboardingControl from './onboarding-variant';
// import OnboardingPage from './OnboardingPage';

export const metadata: Metadata = {
    title: `Buyer Onboarding - ${PAGE_TITLE}`,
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