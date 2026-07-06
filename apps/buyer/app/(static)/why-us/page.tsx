import FinalCtaSection from "./FinalCtaSection";
import RebuiltSection from "./RebuiltSection";
import SourcingFlowSection from "./SourcingFlowSection";
import SourcingTodaySection from "./SourcingTodaySection";
import { WhySection, NotForEveryoneSection } from "./WhySection";
import WtxHero from "./WtxHero";
import './why-us.min.css';

const WhyUs = () => {
  return (
    <div className="wtx-page mt-16">
      <WtxHero/>
      <SourcingTodaySection/>
      <RebuiltSection />
        <SourcingFlowSection />
        <WhySection />
        <NotForEveryoneSection />
        <FinalCtaSection />
    </div>
  );
};
export default WhyUs;
