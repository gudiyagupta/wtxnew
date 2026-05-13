'use client';

import LandingPage from './LandingPage';
import { ModulePassword } from '@wtx/shared/ui';
import { SELLER_MODULE_PASSWORD } from '../constants/env';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useSearchParams } from 'next/navigation';

export default function Index() {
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
        expectedPassword={SELLER_MODULE_PASSWORD || ''}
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

  // Show landing page if verified
  return (
    <section>
      <LandingPage />
    </section>
  );
}
