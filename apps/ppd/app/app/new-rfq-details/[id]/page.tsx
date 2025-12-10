import RfqSubmit from 'apps/ppd/components/new-rfq-quote/rfq-submit';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RFQ Details - World TradeX',
  description:
    'Manage and create Request for Quotes to connect with verified sellers, PPDs, and GoX partners on World TradeX.',
};

const NewRfqPage = () => {
  return <RfqSubmit />;
};

export default NewRfqPage;