import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ReceivedQuotationControl from '.';

export const metadata: Metadata = {
  title: `Recieved Quotation - ${PAGE_TITLE}`,
  description: '',
};

const ReceivedQuotation = () => {
  return (
    <>
      {/* <AdminPageHeader /> */}
      {/* <PurchaseOrderControl /> */}
      <ReceivedQuotationControl />
    </>
  );
};

export default ReceivedQuotation;
