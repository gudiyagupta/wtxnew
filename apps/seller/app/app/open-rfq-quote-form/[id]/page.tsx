import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import RfqOpenSendQuote from '.';


export const metadata: Metadata = {
    title: `Send Quote - ${PAGE_TITLE}`,
    description: '',
};

const Dashboard = () => {
    return (
        <>
            <RfqOpenSendQuote />
        </>
    )
}

export default Dashboard