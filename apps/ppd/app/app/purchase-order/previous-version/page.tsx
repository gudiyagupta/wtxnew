import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import PreviousVersionControl from '.';
// import PurchaseOrderControl from '.';


export const metadata: Metadata = {
    title: `Purchase Order - ${PAGE_TITLE}`,
    description: '',
};

const PreviousVersion = () => {
    return (
        <>
            {/* <AdminPageHeader /> */}
            {/* <PurchaseOrderControl /> */}
            <PreviousVersionControl />
        </>
    )
}

export default PreviousVersion