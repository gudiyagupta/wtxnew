'use client';

import { AdminPageHeader } from '@wtx/shared/ui';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { useSelector } from 'react-redux';

function Dashboard() {

  return (
    <AdminLayout>
      <AdminPageHeader name='Dashboard' />
      <section>
        <div className='card bg-light border-0 rounded-4' style={{ backgroundImage: 'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg)', backgroundRepeat: 'no-repeat', backgroundSize: 'cover', backgroundPosition: 'right' }}>
          <div className='card-body p-lg-12'>
            <h1>Welcome back! FreshCart
            </h1>
            <p>FreshCart is simple &amp; clean design for developer and
              designer.</p>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}

export default Dashboard;