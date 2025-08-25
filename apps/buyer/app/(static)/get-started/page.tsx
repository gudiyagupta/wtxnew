// third party
import { Metadata } from 'next';
// custom
import { PAGE_TITLE } from '@wtx/helper';
import JoinBanner from '../trade-assurance/learn-more/JoinBanner';
import { GET_STARTED_COVER, GET_STARTED_COVER2 } from 'apps/buyer/assets';
import SourcingGuide from './SourcingGuide';
import Banner from '../trade-assurance/learn-more/Banner';
import IntroSection from './IntroSection';

export const metadata: Metadata = {
  title: `Get Started - ${PAGE_TITLE}`,
  description: '',
};

const page = () => {
  return (
    <div className="mt-16">
      <Banner
        imageUrl={GET_STARTED_COVER}
        text="Source, Purchase, and Deliver Your Agricultural Products with Ease on World TradeX"
      />

      {/* What is World TradeX? */}
      <IntroSection />

      {/* New to Sourcing on World TradeX? */}
      <SourcingGuide />

      {/* footer banner */}
      {/* <JoinBanner
        imageUrl={GET_STARTED_COVER2}
        title="Order with Confidence"
        subTitle="Ensure product quality and on-time delivery with Trade Protection, the World TradeX order assurance service."
        btnText="Learn more"
      /> */}
    </div>
  );
};

export default page;
