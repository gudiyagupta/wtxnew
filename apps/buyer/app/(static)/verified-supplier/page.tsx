import './verified-supplier.min.css';
import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { HeroSection } from 'apps/buyer/components/verified-suppliers-page/HeroSection';
import { MeaningSection } from 'apps/buyer/components/verified-suppliers-page/MeaningSection';
import { PillarsSection } from 'apps/buyer/components/verified-suppliers-page/PillarsSection';
import { ContinuousSection } from 'apps/buyer/components/verified-suppliers-page/ContinuousSection';
import { StorefrontSection } from 'apps/buyer/components/verified-suppliers-page/StorefrontSection';
import { SlowerSection } from 'apps/buyer/components/verified-suppliers-page/SlowerSection';
import { ProtectionSection } from 'apps/buyer/components/verified-suppliers-page/ProtectionSection';
import { WatchSection } from 'apps/buyer/components/verified-suppliers-page/WatchSection';
import { SuppliersSection } from 'apps/buyer/components/verified-suppliers-page/SuppliersSection';
import { CTASection } from 'apps/buyer/components/verified-suppliers-page/CTASection';

// recharts uses ResizeObserver / window which are not available in Node — disable SSR
const ChartsSection = dynamic(
  () => import('apps/buyer/components/verified-suppliers-page/ChartsSection').then(m => ({ default: m.ChartsSection })),
  { ssr: false }
);

export const metadata: Metadata = {
  title: `Verified Suppliers - ${PAGE_TITLE}`,
  description:
    'A verified badge is only as good as what stands behind it. WTX verification uses the same KYC/KYB compliance stack regulated banks use.',
};

export default function VerifiedSupplierPage() {
  return (
    <div className="wtx-page">
      <HeroSection />
      <MeaningSection />
      <PillarsSection />
      <ChartsSection />
      <ContinuousSection />
      <StorefrontSection />
      <SlowerSection />
      <ProtectionSection />
      <WatchSection />
      <SuppliersSection />
      <CTASection />
    </div>
  );
}
