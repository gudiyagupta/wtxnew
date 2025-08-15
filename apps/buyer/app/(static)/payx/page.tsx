'use client';
import CrossBorderExpertiseSection from 'apps/buyer/components/Payx-component/CrossBorderSection';
import CtaSection from 'apps/buyer/components/Payx-component/CtaSection';
import DataIntelligenceSection from 'apps/buyer/components/Payx-component/DataIntelligenceSection';
import DataVisualizationSection from 'apps/buyer/components/Payx-component/DataVisualizationSection';
import FeaturesSection from 'apps/buyer/components/Payx-component/FeatureSection';
import HeroSection from 'apps/buyer/components/Payx-component/HeroSection';
import HighlightedFeatures from 'apps/buyer/components/Payx-component/HighlightedFeatures';
import PricingTableSection from 'apps/buyer/components/Payx-component/PricingTableSection';
import SecuritySection from 'apps/buyer/components/Payx-component/SecuritySection';
import UniqueFeatureSection from 'apps/buyer/components/Payx-component/UniqueFeatureSection';
import WorldTradeXSection from 'apps/buyer/components/Payx-component/WorldTradexSection';
import React, { useEffect } from 'react';
import '../../../styles/tailwind.css';
import PayXCardBenefitsSection from 'apps/buyer/components/Payx-component/payxCardBenefitSection';
import HeroCardSection from 'apps/buyer/components/Payx-component/payxCardDaraSection';

const Payx = () => {
  useEffect(() => {
    document.title = 'PayX - The Ultimate Payment Solution';
    // Set default background to black for the Apple Pay style theme
    document.body.style.backgroundColor = '#000000';
    document.body.style.color = '#FFFFFF';

    return () => {
      // Clean up when component unmounts
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    };
  }, []);

  return (
    <div className="overflow-x-hidden bg-black text-white">
      <HeroCardSection/>
      <PayXCardBenefitsSection/>
      <HeroSection targetId="features" />
      <FeaturesSection />
      <HighlightedFeatures />
      <UniqueFeatureSection />
      <DataVisualizationSection />
      <WorldTradeXSection />
      <CrossBorderExpertiseSection />
      <DataIntelligenceSection />
      <PricingTableSection />
      <SecuritySection />
      {/* <CtaSection /> */}
    </div>
  );
};

export default Payx;
