import { Metadata } from 'next';

import { PAGE_TITLE } from '@wtx/helper';
import HeroSection from '../learn-more/HeroSection';
import CoverageSection from '../learn-more/CoverageSection';
import useLearnMore from '../useLearnMore';

import { TRADE_SHIPPING_COVER } from 'apps/buyer/assets';

export const metadata: Metadata = {
  title: `Trade Assurance - ${PAGE_TITLE}`,
  description: '',
};

function Shipping() {
  const { deliveryGuaranteeData, logisticsData } = useLearnMore();
  return (
    <>
      <div className="mt-14">
        <HeroSection
          imageUrl={TRADE_SHIPPING_COVER}
          headingText="Shipping & Logistics Solutions with WorldTradeX"
          subText="Reduce supply chain uncertainties with WorldTradeX’s On-Time Delivery Guarantee and track your shipments with WorldTradeX Logistics."
        />

        {/* on time delivery */}
        <CoverageSection
          title="On-Time Delivery Guarantee"
          subTitle="We ensure your agricultural products arrive on schedule. If delays occur, you’ll receive automatic compensation and no need to negotiate with suppliers."
          coverageData={deliveryGuaranteeData}
        />

        {/* How It Works */}

        {/* WorldTradeX Logistics */}
        <CoverageSection
          title="WorldTradeX Logistics"
          subTitle="WorldTradeX Logistics connects you with trusted logistics partners for smooth, real-time shipment tracking."
          coverageData={logisticsData}
        />

        {/* Explore Shipping Solutions */}
      </div>
    </>
  );
}

export default Shipping;
