import { Metadata } from 'next';

import { PAGE_TITLE } from '@wtx/helper';
import HeroSection from '../learn-more/HeroSection';
import CoverageSection from '../learn-more/CoverageSection';
import useLearnMore from '../useLearnMore';

import { TRADE_SHIPPING_COVER } from 'apps/buyer/assets';
import Banner from '../learn-more/Banner';
import { HelpSection } from 'apps/buyer/components/safe-payments/HelpSection';
import { OrderSteps } from 'apps/buyer/components/safe-payments/OrderSteps';

export const metadata: Metadata = {
  title: `Trade Assurance - ${PAGE_TITLE}`,
  description: '',
};

function Shipping() {
  const {
    deliveryGuaranteeData,
    logisticsData,
    shippingSolutionData,
    howShippingWorks,
  } = useLearnMore();
  return (
    <>
      <div className="mt-16">
        <Banner
          imageUrl={TRADE_SHIPPING_COVER}
          text="Shipping & Logistics Solutions with WorldTradeX"
          description="Reduce supply chain uncertainties with WorldTradeX’s On-Time Delivery Guarantee and track your shipments with WorldTradeX Logistics."
        />

        {/* on time delivery */}
        <CoverageSection
          title="On-Time Delivery Guarantee"
          subTitle="We ensure your agricultural products arrive on schedule. If delays occur, you’ll receive automatic compensation and no need to negotiate with suppliers."
          coverageData={deliveryGuaranteeData}
          titleClassName="text-left"
        />

        {/* How It Works */}
        <OrderSteps
          title={howShippingWorks.title}
          steps={howShippingWorks.steps}
        />

        {/* WorldTradeX Logistics */}
        <CoverageSection
          title="WorldTradeX Logistics"
          subTitle="WorldTradeX Logistics connects you with trusted logistics partners for smooth, real-time shipment tracking."
          coverageData={logisticsData}
          titleClassName="text-left"
        />

        {/* Explore Shipping Solutions */}
        <HelpSection {...shippingSolutionData} />
      </div>
    </>
  );
}

export default Shipping;
