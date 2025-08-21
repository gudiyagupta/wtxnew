'use client';
// third-party
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
// custom
import PublicFooter from 'apps/seller/components/public-footer/public-footer';
import PublicHeader from 'apps/seller/components/public-header/public-header';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const platform = searchParams.get('platform');
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(platform === 'flutter');
  }, [platform]);
  return (
    <main>
      {!pathname.includes('/seller-storefront') && !hide  && <PublicHeader />}
      {children}
      {!pathname.includes('/seller-storefront') && <PublicFooter />}
    </main>
  );
}
