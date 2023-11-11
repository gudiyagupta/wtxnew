/* eslint-disable*/
import { AdminPageHeader } from '@wtx/shared/ui';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import ProductPageLayout from './productPageLayout';

function Products() {

  return (
    <AdminLayout>
      <AdminPageHeader name='Products' />
      <ProductPageLayout />
    </AdminLayout>
  );
}

export default Products;
