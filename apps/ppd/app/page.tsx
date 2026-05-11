'use client';

import React, { useEffect, useRef, useState } from 'react';
import Header from '../components/header/header';
import Footer from '../components/footer/footer';
import SearchBar from '../components/aisearchBar/SearchBar';
import { Globe } from 'lucide-react';
import ChatbotButton from '../components/chatbotButton/ChatbotButton';
import WorldTradeXIntro from '../components/landingPage/WorldTradeXIntro';
import HowPPDWorks from '../components/landingPage/HowPPDWorks';
import AboutPPD from '../components/landingPage/AboutPPD';
import Sustainability from '../components/landingPage/Sustainability';
import CTASection from '../components/landingPage/CTASection';
import MainHero from '../components/landingPage/MainHero';
import Cookies from 'js-cookie';
import { ModulePassword } from '@wtx/shared/ui';
import { PPD_MODULE_PASSWORD } from '../constants';
import { useSearchParams } from 'next/navigation';

const Dashboard = () => {
  const capabilitiesRef = useRef<HTMLDivElement>(null);
  const getLoggedUser = () => {
    return Cookies.get('accessToken') || '';
  };
  const token = getLoggedUser();
  const scrollToHowPPDWorks = () => {
    if (capabilitiesRef.current) {
      capabilitiesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');

  useEffect(() => {
    // Check if password is verified
    const verified = Cookies.get('wtxRedirectToDashboard') === 'true';
    setIsVerified(verified);
  }, []);

  // Show password form if not verified (skip for flutter platform)
  if (isVerified === false && platform !== 'flutter') {
    return (
      <ModulePassword
        cookieName="wtxRedirectToDashboard"
        expectedPassword={PPD_MODULE_PASSWORD || ''}
        cookieExpirationDays={7}
        defaultRedirect="/"
        passwordLabel="Enter Password"
        description="Please enter the password to access this platform"
        title="Platform Locked"
        successMessage="Access granted!"
        errorMessage="Invalid password. Please try again."
        onVerifySuccess={() => setIsVerified(true)}
        skipAutoRedirect={false}
      />
    );
  }

  // Show loading while checking
  if (isVerified === null) {
    return null;
  }

  return (
    <>
      <Header />
      <MainHero onLearnMoreClick={scrollToHowPPDWorks} />
      <WorldTradeXIntro />

      <div className="gradient-background d-flex flex-column align-items-center justify-content-center">
        {/* Pill Badge */}
        <div className="container d-flex flex-column align-items-center justify-content-center">
          <div className="pill-badge mb-6">
            <Globe size={16} />
            <span>The Future of Global B2B Commerce</span>
          </div>
          <h1 className="fs-1 text-white fw-bold mb-6">
            World TradeX AI Assistant
          </h1>
          <p className="fs-4 text-white mb-6">
            Your intelligent guide to global trade, procurement, manufacturing,
            and logistics
          </p>

          {/* Search Bar */}
          <div className="w-100 mb-5" style={{ maxWidth: '800px' }}>
            <SearchBar id="search-section" />
          </div>
        </div>
      </div>
      <div ref={capabilitiesRef}>
        <HowPPDWorks />
      </div>
      <AboutPPD />
      <Sustainability />
      {!token && <CTASection />}

      <Footer />
      <ChatbotButton targetId="search-section" />
    </>
  );
};

export default Dashboard;
