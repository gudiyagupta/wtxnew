import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import TrackStatus from './index';


export const metadata: Metadata = {
    title: `Purchase Order - ${PAGE_TITLE}`,
    description: '',
};

const PurchaseOrder = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            <TrackStatus />

        </>
    )
}

export default PurchaseOrder