import PublicFooter from 'apps/seller/components/public-footer/public-footer';
import PublicHeader from 'apps/seller/components/public-header/public-header';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            {/* <PublicHeader /> */}
            {children}
            {/* <PublicFooter /> */}
        </>
    );
}