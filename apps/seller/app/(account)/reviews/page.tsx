import ReviewPageLayout from "./reviewPageLayout"
import { Metadata } from 'next';
import { PAGE_TITLE } from '@wtx/helper';

export const metadata: Metadata = {
    title: `Review Products - ${PAGE_TITLE}`,
    description: '',
};
const ReviewPage = () => {
    return (
        <ReviewPageLayout />
    )
}

export default ReviewPage