import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import HowToSell from './HowToSell';


export const metadata: Metadata = {
    title: `How To Sell - ${PAGE_TITLE}`,
    description: '',
};

const AccepteViewQuote  = () => {
    return (
        <>
            <HowToSell />
        </>
    )
}

export default AccepteViewQuote