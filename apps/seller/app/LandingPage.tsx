'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PublicFooter from '../components/public-footer/public-footer';
import PublicHeader from '../components/public-header/public-header';
import ChatbotButton from '../components/chatbotButton/ChatbotButton';
import {
  HeroSection,
  // TrustBadges,
  // PatternSection,
  // FarmSection,
  // ValueColumns,
  // BottomSection,
  // LegacySection,
  NarrativeIntro,
  PatternSectionNew,
  FirstMeans,
  ClaimFarm,
  LocalBuyer,
  WhatWereNot,
  WhatsDifferent,
  WhatYouKeep,
  AtStake,
  HowToStart,
  Timeline,
  WhoWeSayNo,
  YourMove,
  MarketAccessEngine,
  MathCharts
} from '../components/landing-page';
import Cookies from 'js-cookie';
import '../components/landing-page/landing-page.css';

const LandingPage = () => {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);

  return (
    <div className="lp-root">
      {!hide && <PublicHeader />}
      <main id="main-content">
        <HeroSection />
        <NarrativeIntro />
        <PatternSectionNew />
        <FirstMeans />
        <ClaimFarm />
        <LocalBuyer />
        <WhatWereNot />
        <WhatsDifferent />
        <MarketAccessEngine />
        <WhatYouKeep />
        <MathCharts />
        <AtStake />
        <HowToStart />
        <Timeline />
        <WhoWeSayNo />
        <YourMove />
      </main>
      {!hide && <PublicFooter />}
      {!hide && <ChatbotButton targetId="search-section" />}
    </div>
  );
};

export default LandingPage;
