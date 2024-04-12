import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import PurchaseOrderControl from './index';


export const metadata: Metadata = {
    title: `Purchase Order - ${PAGE_TITLE}`,
    description: '',
};

const PurchaseOrder = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <PurchaseOrderControl />

        </>
    )
}

export default PurchaseOrder