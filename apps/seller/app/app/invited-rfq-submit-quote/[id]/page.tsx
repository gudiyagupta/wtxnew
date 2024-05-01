import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import InvitedRfqSumbitQuote from '.';


export const metadata: Metadata = {
    title: `Submit Quote - ${PAGE_TITLE}`,
    description: '',
};

const InvitedSubmitQuote  = () => {
    return (
        <>
            <InvitedRfqSumbitQuote />
        </>
    )
}

export default InvitedSubmitQuote