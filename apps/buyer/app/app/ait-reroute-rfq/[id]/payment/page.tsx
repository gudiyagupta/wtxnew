import { Metadata } from 'next';
import AitRerouteRfqPaymentClient from './ait-reroute-rfq-payment-client';

interface RerouteEscrowPaymentPageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({
  params,
}: RerouteEscrowPaymentPageProps): Promise<Metadata> {
  return {
    title: `${params.id} Escrow Payment | World TradeX`,
  };
}

const RerouteEscrowPaymentPage = ({ params }: RerouteEscrowPaymentPageProps) => {
  return <AitRerouteRfqPaymentClient listingId={params.id} />;
};

export default RerouteEscrowPaymentPage;
