'use client'
// third-party
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
// custom
import PublicFooter from 'apps/seller/components/public-footer/public-footer';
import PublicHeader from 'apps/seller/components/public-header/public-header';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams()
  const platform = searchParams.get('platform')
  const [hide, setHide] = useState(false)

  useEffect(() => {
    setHide(platform === 'flutter')
  }, [platform])
    return (
        <main>
           {!hide && <PublicHeader />}
            {children}
            <PublicFooter />
        </main>
    );
}