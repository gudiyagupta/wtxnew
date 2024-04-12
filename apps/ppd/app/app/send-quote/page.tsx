import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SendQuoteControl from '.';

export const metadata: Metadata = {
    title: `Send Quote - ${PAGE_TITLE}`,
    description: '',
};

const SendQuote = () => {
    return (
        <>
           <SendQuoteControl />
        </>
    )
}

export default SendQuote