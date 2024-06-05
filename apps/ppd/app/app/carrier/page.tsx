import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Carrier from '.';

export const metadata: Metadata = {
    title: `Carrier - ${PAGE_TITLE}`,
    description: '',
};

const CarrierPage = () => {
    return (
        <>
            <Carrier />
        </>
    )
}

export default CarrierPage