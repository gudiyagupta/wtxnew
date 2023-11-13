import AdminLayout from "apps/seller/components/admin-layout/admin-layout"
import { useState } from "react"
import ProductLayout from "./productLayout"
import { Metadata } from 'next';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
    title: `Products - ${PAGE_TITLE}`,
    description: '',
};
const Products = () => {

    return (
            <ProductLayout />
    )
}

export default Products
