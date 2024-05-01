import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import RejectedRfqViewQuote from '.';


export const metadata: Metadata = {
    title: `View Quote - ${PAGE_TITLE}`,
    description: '',
};

const RejectedViewQuote  = () => {
    return (
        <>
            <RejectedRfqViewQuote />
        </>
    )
}

export default RejectedViewQuote