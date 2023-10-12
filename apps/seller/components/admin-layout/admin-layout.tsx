'use client';

import AdminHeader from '../admin-header/admin-header';
import AdminNav from '../admin-nav/admin-nav';

export interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout(props: AdminLayoutProps) {
  return (
    <div>
      <AdminHeader />
      <div className='main-wrapper'>
        <AdminNav />
        <main className='main-content-wrapper'>
          {props.children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;