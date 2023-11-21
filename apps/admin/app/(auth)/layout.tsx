import AdminHeader from 'apps/admin/components/admin-header/AdminHeader';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <AdminHeader />
            {children}
        </>
    );
}