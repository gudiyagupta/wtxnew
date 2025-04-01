// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import HeroSection from './HeroSection';
import ProtectionOverview from './ProtectionOverview';
import SafeguardProcess from './SafeguardProcess';
import CoverageSection from './CoverageSection';
import JoinBanner from './JoinBanner';

import { TRADE_COVER } from 'apps/buyer/assets';
import useLearnMore from './useLearnMore';

export const metadata: Metadata = {
  title: `Trade Assurance - ${PAGE_TITLE}`,
  description: '',
};

function LearnMore() {
  const { coverageData } = useLearnMore();

  return (
    <>
      <div className="mt-14">
        {/* banner image */}
        <HeroSection
          imageUrl={TRADE_COVER}
          headingText="Secure Your Agricultural Purchases from Order to Delivery"
        />

        <ProtectionOverview />
        <SafeguardProcess />

        {/* what is covered */}
        <CoverageSection title="What is covered" coverageData={coverageData} />
        
        {/* footer banner */}
        <JoinBanner />
      </div>
    </>
  );
}

export default LearnMore;
