import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import AddressMasterControl from './index';

export const metadata: Metadata = {
    title: `Address Master - ${PAGE_TITLE}`,
    description: '',
};

const AddressMaster = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <AddressMasterControl />
        </>
    )
}

export default AddressMaster