'use client';

import { usePathname } from 'next/navigation';
import PublicHeader from 'apps/seller/components/public-header/public-header';

const HIDE_HEADER_PREFIXES = ['/user-selection', '/onboarding'];

export default function ConditionalPublicHeader() {
  const pathname = usePathname();
  const shouldHideHeader = HIDE_HEADER_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix)
  );

  if (shouldHideHeader) {
    return null;
  }

  return <PublicHeader />;
}
