import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import DriverDetailsControl from '.';

export const metadata: Metadata = {
    title: `Driver Details - ${PAGE_TITLE}`,
    description: '',
};

const Dashboard = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <DriverDetailsControl />
        </>
    )
}

export default Dashboard