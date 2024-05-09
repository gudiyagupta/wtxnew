import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Message from './index';

export const metadata: Metadata = {
    title: `Message - ${PAGE_TITLE}`,
    description: '',
};

const Dashboard = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <Message />
        </>
    )
}

export default Dashboard