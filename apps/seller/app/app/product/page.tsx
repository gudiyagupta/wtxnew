import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ProductList from './product-list';
import { ProductProvider } from './useProduct';

export const metadata: Metadata = {
  title: `Products - ${PAGE_TITLE}`,
  description: '',
};

export default function Page() {
  return (
    <ProductProvider>
      <ProductList />
    </ProductProvider>
  );
}
