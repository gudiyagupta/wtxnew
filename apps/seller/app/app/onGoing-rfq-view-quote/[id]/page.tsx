import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import OngoingRfqSumbitQuote from '.';


export const metadata: Metadata = {
    title: `Submit Quote - ${PAGE_TITLE}`,
    description: '',
};

const OnGoingSubmitQuote  = () => {
    return (
        <>
            <OngoingRfqSumbitQuote />
        </>
    )
}

export default OnGoingSubmitQuote