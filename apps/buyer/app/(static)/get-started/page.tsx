import './get-started.min.css';
import { Metadata } from 'next';
import { PAGE_TITLE } from '@wtx/helper';
import { HeroSection } from 'apps/buyer/components/get-started/HeroSection';
import { PrepSection } from 'apps/buyer/components/get-started/PrepSection';
import { FlowSection } from 'apps/buyer/components/get-started/FlowSection';
import { SupportSection } from 'apps/buyer/components/get-started/SupportSection';
import { WatchSection } from 'apps/buyer/components/get-started/WatchSection';
import { CTASection } from 'apps/buyer/components/get-started/CTASection';

export const metadata: Metadata = {
  title: `Get Started - ${PAGE_TITLE}`,
  description:
    'Your first verified trade is closer than you think. End-to-end onboarding guide for buyers and traders on World TradeX.',
};

export default function GetStartedPage() {
  return (
    <div className="wtx-page mt-10">
      <HeroSection />
      <PrepSection />
      <FlowSection />
      <SupportSection />
      <WatchSection />
      <CTASection />
    </div>
  );
}
