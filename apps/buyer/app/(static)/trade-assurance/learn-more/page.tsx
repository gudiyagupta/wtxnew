// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import HeroSection from './HeroSection';
import ProtectionOverview from './ProtectionOverview';
import SafeguardProcess from './SafeguardProcess';
import CoverageSection from './CoverageSection';
import JoinBanner from './JoinBanner';

import { TRADE_COVER, TRADE_COVER2 } from 'apps/buyer/assets';
import useLearnMore from '../useLearnMore';
import Banner from './Banner';

export const metadata: Metadata = {
  title: `Trade Assurance - ${PAGE_TITLE}`,
  description: '',
};

function LearnMore() {
  const { coverageData } = useLearnMore();

  return (
    <>
      <div className="mt-16">
        {/* banner image */}
        <Banner
          imageUrl={TRADE_COVER}
          text="Secure Your Agricultural Purchases from Order to Delivery"
        />

        <ProtectionOverview />

        <SafeguardProcess />

        {/* what is covered */}
        <CoverageSection
          title="What is covered"
          coverageData={coverageData}
          titleClassName="text-center"
        />

        {/* footer banner */}
        <JoinBanner
          imageUrl={TRADE_COVER2}
          title="Join Thousands of Buyers Benefiting from World TradeX Protection!"
          subTitle="Grow your agribusiness with confidence"
          btnText="Explore Secure Purchasing Today!"
        />
      </div>
    </>
  );
}

export default LearnMore;
