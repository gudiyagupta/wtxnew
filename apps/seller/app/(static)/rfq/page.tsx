import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Rfq from './Rfq';


export const metadata: Metadata = {
    title: `RFQ - ${PAGE_TITLE}`,
    description: '',
};

const AccepteViewQuote  = () => {
    return (
        <>
            <Rfq />
        </>
    )
}

export default AccepteViewQuote