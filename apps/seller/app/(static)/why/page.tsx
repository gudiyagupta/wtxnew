import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Why from './Why';


export const metadata: Metadata = {
    title: `Why - ${PAGE_TITLE}`,
    description: '',
};

const AccepteViewQuote  = () => {
    return (
        <>
            <Why />
        </>
    )
}

export default AccepteViewQuote