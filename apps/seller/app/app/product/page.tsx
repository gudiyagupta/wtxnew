import { PAGE_TITLE } from '@wtx/helper';
import { AdminPageHeader } from "@wtx/shared/ui";
import { Metadata } from 'next';
import ProductList from './product-list';

export const metadata: Metadata = {
    title: `Products - ${PAGE_TITLE}`,
    description: '',
};

export default function Page() {
    return (
        <>
            <AdminPageHeader name='Products' buttonName="Create Product" link="/app/product/create" />
            <ProductList />
        </>
    )
}