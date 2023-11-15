import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: `Wholesale E-Commerce - ${PAGE_TITLE}`,
    description: '',
};

const WholesaleEcommerce = () => {
    return (
        <h1 className='text-center my-4'>Coming Soon in 2024</h1>
    )
}

export default WholesaleEcommerce