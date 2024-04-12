import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import PreviousQuoteDetailsControl from '.';

export const metadata: Metadata = {
  title: `Previous Quotation - ${PAGE_TITLE}`,
  description: '',
};

const PreviousQuotationDetails = () => {
  return (
    <>
      <PreviousQuoteDetailsControl />
    </>
  );
};

export default PreviousQuotationDetails;
