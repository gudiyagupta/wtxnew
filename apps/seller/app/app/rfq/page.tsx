import { PAGE_TITLE } from '@wtx/helper';
import { AdminPageHeader } from "@wtx/shared/ui";
import { Metadata } from 'next';
import RequestForQuote from './request-for-quote';
import RFQDashboard from '.';

export const metadata: Metadata = {
    title: `RFQ - Request For Quotation - ${PAGE_TITLE}`,
    description: '',
};

const Page = () => {
    return (
        <>
            {/* <AdminPageHeader name='RFQ' />
            <RequestForQuote /> */}
            <RFQDashboard />
        </>
    )
}

export default Page