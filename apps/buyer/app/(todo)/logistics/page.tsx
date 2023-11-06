import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: `Logistics - ${PAGE_TITLE}`,
    description: '',
};

function Logistics() {
    return (
        <h1 className='text-center my-5'>Coming Soon in 2024</h1>
    );
}

export default Logistics;