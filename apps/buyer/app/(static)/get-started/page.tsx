// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import HeroSection from '../trade-assurance/learn-more/HeroSection';
import JoinBanner from '../trade-assurance/learn-more/JoinBanner';
import { GET_STARTED_COVER, GET_STARTED_COVER2 } from 'apps/buyer/assets';

export const metadata: Metadata = {
  title: `Get Started - ${PAGE_TITLE}`,
  description: '',
};

const page = () => {
  return (
    <div className="mt-14">
      <HeroSection
        imageUrl={GET_STARTED_COVER}
        headingText="Source, Purchase, and Deliver Your Agricultural Products with Ease on WorldTradeX"
      />

      {/* What is WorldTradeX? */}

      {/* New to Sourcing on WorldTradeX? */}

      {/* footer banner */}
      <JoinBanner
        imageUrl={GET_STARTED_COVER2}
        title="Order with Confidence"
        subTitle="Ensure product quality and on-time delivery with Trade Protection, the WorldTradeX order assurance service."
        btnText="Learn more"
      />
    </div>
  );
};

export default page;
