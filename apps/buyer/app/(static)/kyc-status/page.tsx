import { Suspense } from 'react';
import { Metadata } from 'next';
import KycStatusClient from './kyc-status-client';

export const metadata: Metadata = {
  title: 'Verification Status - World TradeX',
};

/**
 * Shufti Pro `redirect_url` target — where the hosted verification journey
 * drops the user once they are done. Deliberately outside the middleware
 * matcher so the redirect always lands, even when the session cookie is not
 * carried across (the client renders a sign-in prompt in that case).
 */
const Page = () => {
  return (
    <Suspense fallback={null}>
      <KycStatusClient />
    </Suspense>
  );
};

export default Page;
