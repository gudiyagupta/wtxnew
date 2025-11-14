import { Metadata } from 'next';
import ActiveRfq from './active-rfq';

export const metadata: Metadata = {
  title: 'Active RFQs - World TradeX',
  description:
    'Manage and create Request for Quotes to connect with verified sellers, PPDs, and GoX partners on World TradeX.',
};

const NewRfqPage = () => {
  return <ActiveRfq />;
};

export default NewRfqPage;