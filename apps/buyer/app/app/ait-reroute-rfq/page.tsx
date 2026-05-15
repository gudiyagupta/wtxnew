import { Metadata } from 'next';
import AitRerouteRfqList from './ait-reroute-rfq-list';

export const metadata: Metadata = {
  title: 'AIT reroute rfq - World TradeX',
  description: 'View AIT reroute RFQ list cards on World TradeX.',
};

const AitRerouteRfqPage = () => {
  return <AitRerouteRfqList />;
};

export default AitRerouteRfqPage;
