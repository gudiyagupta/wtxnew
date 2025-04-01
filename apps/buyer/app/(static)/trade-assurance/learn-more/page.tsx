import { Metadata } from 'next';

import { PAGE_TITLE } from '@wtx/helper';
import HeroSection from './HeroSection';
import ProtectionOverview from './ProtectionOverview';
import SafeguardProcess from './SafeguardProcess';
import CoverageSection from './CoverageSection';
import JoinBanner from './JoinBanner';

export const metadata: Metadata = {
  title: `Trade Assurance - ${PAGE_TITLE}`,
  description: '',
};

function TradeAssurance() {
  return (
    <>
      <div className="mt-14">
        <HeroSection />
        <ProtectionOverview />
        <SafeguardProcess />
        <CoverageSection />
        <JoinBanner />
      </div>
    </>
  );
}

export default TradeAssurance;
