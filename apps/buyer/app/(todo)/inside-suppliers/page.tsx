import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Inside Suppliers - ${PAGE_TITLE}`,
  description: '',
};

function InsideSuppliers() {
  return (
    <h1 className='text-center my-5'>Coming Soon in 2024</h1>
  );
}

export default InsideSuppliers;