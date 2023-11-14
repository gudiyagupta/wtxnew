import UpdateProductLayout from "./updatePrducctLayout"
import { Metadata } from 'next';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
    title: `Update Product - ${PAGE_TITLE}`,
    description: '',
};

const UpdateProduct = () => {
    return (
        <UpdateProductLayout />
    )
}

export default UpdateProduct