import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SavedBankDetailsControl from './index';

export const metadata: Metadata = {
    title: `Saved Bank Details - ${PAGE_TITLE}`,
    description: '',
};

const SavedBank = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <SavedBankDetailsControl />
        </>
    )
}

export default SavedBank