// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import './trade-assurance.min.css';
import HeroSection from './HeroSection';
import ProtectionOverview from './ProtectionOverview';
import SafeguardProcess from './SafeguardProcess';
import CoverageSection from './CoverageSection';
import Protections from './Protections';
import WhenWrong from './WhenWrong';
import { WhyWho } from './WhyWho';
import { Closing } from './Closing';


import { TRADE_COVER, TRADE_COVER2 } from 'apps/buyer/assets';
import useLearnMore from '../useLearnMore';
// import Banner from './Banner';
// import JoinBanner from './JoinBanner';

export const metadata: Metadata = {
  title: `Trade Assurance - ${PAGE_TITLE}`,
  description: '',
};

function LearnMore() {
  const { coverageData } = useLearnMore();

  return (
    <>
      <div className="wtx-page mt-16">
        {/* banner image */}
        {/* <Banner
          imageUrl={TRADE_COVER}
          text="Secure Your Agricultural Purchases from Order to Delivery"
        />
        
        */}

        <HeroSection />
        <ProtectionOverview />
        <SafeguardProcess />
        <CoverageSection  />
        <Protections />
        <WhenWrong />
        <WhyWho />
        <Closing />

        {/* footer banner */}
        {/* <JoinBanner
          imageUrl={TRADE_COVER2}
          title="Join Thousands of Buyers Benefiting from World TradeX Protection!"
          subTitle="Grow your agribusiness with confidence"
          btnText="Explore Secure Purchasing Today!"
        /> */}
      </div>
    </>
  );
}

export default LearnMore;
