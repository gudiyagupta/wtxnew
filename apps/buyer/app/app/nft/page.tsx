import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import DashboardControl from './index';

export const metadata: Metadata = {
    title: `Return & Refund - ${PAGE_TITLE}`,
    description: '',
};

const Dashboard = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <DashboardControl />
        </>
    )
}

export default Dashboard