import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import MasterControl from './index';

export const metadata: Metadata = {
    title: `Master - ${PAGE_TITLE}`,
    description: '',
};

const Dashboard = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <MasterControl />
        </>
    )
}

export default Dashboard