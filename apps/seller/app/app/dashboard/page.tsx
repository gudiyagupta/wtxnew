'use client';

import { AdminPageHeader } from '@wtx/shared/ui';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { useSelector } from 'react-redux';

function Dashboard() {

  return (
    <AdminLayout>
      <AdminPageHeader name='Dashboard' />
    </AdminLayout>
  );
}

export default Dashboard;