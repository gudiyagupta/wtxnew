// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import OnboardingPage from './OnboardingPage';

export const metadata: Metadata = {
    title: `PPD Onboarding - ${PAGE_TITLE}`,
    description: '',
};

const SellerOnboarding = () => {
    return (
        <>
            <OnboardingPage />
        </>
    );
}

export default SellerOnboarding;