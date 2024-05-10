import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Notification from './index';

export const metadata: Metadata = {
    title: `Notifications - ${PAGE_TITLE}`,
    description: '',
};

const Dashboard = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <Notification />
        </>
    )
}

export default Dashboard