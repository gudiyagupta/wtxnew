import { PAGE_TITLE } from '@wtx/helper';
import { AdminPageHeader } from "@wtx/shared/ui";
import { Metadata } from 'next';
import ReviewPageLayout from "./review-list";

export const metadata: Metadata = {
    title: `Customer Reviews - ${PAGE_TITLE}`,
    description: '',
};

const Page = () => {
    return (
        <>
            <AdminPageHeader name='Customer Ratings & Reviews' />
            <ReviewPageLayout />
        </>
    )
}

export default Page