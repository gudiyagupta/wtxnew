import PublicFooter from 'apps/seller/components/public-footer/public-footer';
import ConditionalPublicHeader from './components/ConditionalPublicHeader';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ConditionalPublicHeader />
      {children}
      <PublicFooter />
    </>
  );
}
