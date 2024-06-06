import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ViewRaiseRFQ from '.';

export const metadata: Metadata = {
    title: `Raise RFQ - ${PAGE_TITLE}`,
    description: '',
};

const ViewQuote = () => {
    return (
        <>
            <ViewRaiseRFQ />
        </>
    )
}

export default ViewQuote