import { PAGE_TITLE } from '@wtx/helper';
import PublicFooter from 'apps/seller/components/public-footer/public-footer';
import PublicHeader from 'apps/seller/components/public-header/public-header';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: `Learning Center - ${PAGE_TITLE}`,
    description: '',
};

const LearningCenter = () => {
    return (
        <>
            <PublicHeader />
            <h1 className='text-center my-4'>Coming Soon in 2024</h1>
            <PublicFooter />
        </>
    )
}

export default LearningCenter