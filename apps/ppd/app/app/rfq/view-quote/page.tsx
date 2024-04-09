import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ViewQuoteControl from '.';

export const metadata: Metadata = {
    title: `View Quote - ${PAGE_TITLE}`,
    description: '',
};

const ViewQuote = () => {
    return (
        <>
            <ViewQuoteControl />
        </>
    )
}

export default ViewQuote