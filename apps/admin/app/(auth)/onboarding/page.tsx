import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import OnboardingControl from './onboarding-control';

export const metadata: Metadata = {
    title: `Seller Onboarding - ${PAGE_TITLE}`,
    description: '',
};

const SellerOnboarding = () => {
    return (
        <>
            <OnboardingControl />
        </>
    );
}

export default SellerOnboarding;