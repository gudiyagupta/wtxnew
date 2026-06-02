'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PublicFooter from '../components/public-footer/public-footer';
import PublicHeader from '../components/public-header/public-header';
import ChatbotButton from '../components/chatbotButton/ChatbotButton';
import {
  HeroSection,
  TrustBadges,
  PatternSection,
  FarmSection,
  ValueColumns,
  BottomSection,
  LegacySection
} from '../components/landing-page';
import Cookies from 'js-cookie';

const LandingPage = () => {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);

  return (
    <>
      {!hide && <PublicHeader />}
      <main id="main-content">
        <HeroSection />
        <TrustBadges />
        <LegacySection />
        <PatternSection />
        <FarmSection />
        <ValueColumns />
        <BottomSection />
      </main>
      {!hide && <PublicFooter />}
      {!hide && <ChatbotButton targetId="search-section" />}
    </>
  );
};

export default LandingPage;
