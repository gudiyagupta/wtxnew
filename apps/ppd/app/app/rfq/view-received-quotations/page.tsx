import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import ReceivedQuotationControl from '.';

export const metadata: Metadata = {
  title: `Received Quotation - ${PAGE_TITLE}`,
  description: '',
};

const ReceivedQuotation = () => {
  return (
    <>
      <ReceivedQuotationControl />
    </>
  );
};

export default ReceivedQuotation;
