'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Header from '../components/header/header';
import Footer from '../components/footer/footer';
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

const DashboardContent = () => {
  const getLoggedUser = () => {
    return Cookies.get('accessToken') || '';
  };
  const token = getLoggedUser();

  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');

  useEffect(() => {
    const verified = Cookies.get('wtxRedirectToDashboard') === 'true';
    setIsVerified(verified);
  }, []);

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

  if (isVerified === null) {
    return null;
  }

  return (
    <>
      <Header />
      <main>
        <MainHero />
        <WorldTradeXIntro />
        <HowPPDWorks />
        <AboutPPD />
        <Sustainability />
        <CTASection show={!token} />
      </main>
      <Footer />
      <ChatbotButton targetId="search-section" />
    </>
  );
};

// DashboardContent reads useSearchParams(); keeping it under a Suspense boundary
// stops the whole page from opting out of prerendering into client-side rendering.
const Dashboard = () => (
  <Suspense>
    <DashboardContent />
  </Suspense>
);

export default Dashboard;
