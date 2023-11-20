import AdminHeader from 'apps/admin/components/admin-header/AdminHeader';
import PublicFooter from 'apps/seller/components/public-footer/public-footer';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <AdminHeader />
            {children}
            <PublicFooter />
        </>
    );
}