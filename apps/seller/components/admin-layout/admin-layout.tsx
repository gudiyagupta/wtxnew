'use client';

import { AdminMenu } from '@wtx/shared/ui';

const items = require('./../../data/admin_menu.json');

export interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout(props: AdminLayoutProps) {
  return (
    <div>
      <div className='main-wrapper'>
        <AdminMenu items={items} />
        <main className='main-content-wrapper'>
          {props.children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;