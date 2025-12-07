'use client';
import PublicFooter from 'apps/seller/components/public-footer/public-footer';
import ConditionalPublicHeader from './components/ConditionalPublicHeader';
import { usePathname } from 'next/navigation';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname()
  const authSegments = new Set([
    'login',
    'register',
    'onboarding',
    'forgot-password',
    'update-password',
    'user-selection',
    'logout',
    'sso',
  ]);
  const currentSegment = pathname?.split('/')?.[1] || '';
  const isAuthRoute = authSegments.has(currentSegment);
  return (
    <>
      {!isAuthRoute && <ConditionalPublicHeader />}
      {children}
      {!isAuthRoute && <PublicFooter />}
    </>
  );
}
