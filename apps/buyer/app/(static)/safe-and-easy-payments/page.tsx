import './safe-and-easy-payments.min.css';
import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import { HeroSection } from 'apps/buyer/components/safe-payments/HeroSection';
import { WireProblemSection } from 'apps/buyer/components/safe-payments/WireProblemSection';
import { SafeSection } from 'apps/buyer/components/safe-payments/SafeSection';
import { EasySection } from 'apps/buyer/components/safe-payments/EasySection';
import { RolesSection } from 'apps/buyer/components/safe-payments/RolesSection';
import { TrustWhySection } from 'apps/buyer/components/safe-payments/TrustWhySection';

export const metadata: Metadata = {
  title: `Safe and Easy Payments - ${PAGE_TITLE}`,
  description:
    'Payments infrastructure for the global food supply chain — escrow on U.S.-regulated rails, milestone-gated release, KYC/KYB, locked FX, and local-currency payouts.',
};

function SafeAndEasyPayments() {
  return (
    <div className="wtx-page">
      <HeroSection />
      <WireProblemSection />
      <SafeSection />
      <EasySection />
      <RolesSection />
      <TrustWhySection />
    </div>
  );
}

export default SafeAndEasyPayments;
