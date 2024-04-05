import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SavedCardsControl from './index';

export const metadata: Metadata = {
    title: `Saved Cards - ${PAGE_TITLE}`,
    description: '',
};

const AddressMaster = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <SavedCardsControl />
        </>
    )
}

export default AddressMaster