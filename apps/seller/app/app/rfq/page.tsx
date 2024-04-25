import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import RFQDashboard from '.';

export const metadata: Metadata = {
    title: `RFQ - Request For Quotation - ${PAGE_TITLE}`,
    description: '',
};

const Page = () => {
    return (
        <>
            <RFQDashboard />
        </>
    )
}

export default Page