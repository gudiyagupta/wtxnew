import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import Payments from './index';


export const metadata: Metadata = {
    title: `Purchase Order - ${PAGE_TITLE}`,
    description: '',
};

const PurchaseOrder = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <Payments />

        </>
    )
}

export default PurchaseOrder