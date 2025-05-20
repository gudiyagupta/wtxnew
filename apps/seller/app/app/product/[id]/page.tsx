import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ProductDetailLayout from './productDetailLayout';
import { ProductProvider } from '../useProduct';

export const metadata: Metadata = {
  title: `Product Details - ${PAGE_TITLE}`,
  description: '',
};
const ProductDetails = () => {
  return (
    <ProductProvider>
      <ProductDetailLayout />
    </ProductProvider>
  );
};

export default ProductDetails;
