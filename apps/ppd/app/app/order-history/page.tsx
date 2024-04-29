import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import OrderHistory from './index';
import { AdminPageHeader } from '@wtx/shared/ui';

export const metadata: Metadata = {
    title: `Order History - ${PAGE_TITLE}`,
    description: '',
};

const Dashboard = () => {
    return (
        <div className='mt-5'>
            <AdminPageHeader name='Order History' />
            <OrderHistory />
        </div>
    )
}

export default Dashboard