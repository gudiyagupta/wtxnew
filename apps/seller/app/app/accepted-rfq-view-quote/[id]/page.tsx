import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import AcceptedRfqViewQuote from '.';


export const metadata: Metadata = {
    title: `View Quote - ${PAGE_TITLE}`,
    description: '',
};

const AccepteViewQuote  = () => {
    return (
        <>
            <AcceptedRfqViewQuote />
        </>
    )
}

export default AccepteViewQuote