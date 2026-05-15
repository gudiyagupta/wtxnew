import { Metadata } from 'next';
import AitRerouteRfqDetailClient from './ait-reroute-rfq-detail-client';

interface AitRerouteRfqDetailPageProps {
  params: {
    id: string;
  };
}

export async function generateMetadata({
  params,
}: AitRerouteRfqDetailPageProps): Promise<Metadata> {
  return {
    title: `${params.id} - AIT reroute rfq detail | World TradeX`,
  };
}

const AitRerouteRfqDetailPage = ({ params }: AitRerouteRfqDetailPageProps) => {
  return <AitRerouteRfqDetailClient listingId={params.id} />;
};

export default AitRerouteRfqDetailPage;
