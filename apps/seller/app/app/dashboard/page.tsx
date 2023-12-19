import { PAGE_TITLE } from '@wtx/helper';
import { AdminPageHeader } from '@wtx/shared/ui';
import { Metadata } from 'next';
import DashboardControl from './dashboard-control';

export const metadata: Metadata = {
    title: `Dashboard - ${PAGE_TITLE}`,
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