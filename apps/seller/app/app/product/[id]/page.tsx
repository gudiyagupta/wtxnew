import AdminLayout from "apps/seller/components/admin-layout/admin-layout"
import ProductDetailLayout from "./productDetailLayout"
import { Metadata } from 'next';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
    title: `Product Details - ${PAGE_TITLE}`,
    description: '',
};
const ProductDetails = () => {
    return (
        <ProductDetailLayout />
    )
}

export default ProductDetails