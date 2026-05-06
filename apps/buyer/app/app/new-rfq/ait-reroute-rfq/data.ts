import { AiRerouteRfqCardItem } from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ai-reroute-rfq-card';

export interface AiRerouteRfqDetailData extends AiRerouteRfqCardItem {
  statusLabel: string;
  requestDate: string;
  intentFee: string;
  distanceDeviation: string;
  oldRoute: {
    city: string;
    yard: string;
  };
  newRoute: {
    city: string;
    yard: string;
  };
  routeChangeLabel: string;
  routeWithinLabel: string;
  shipmentOverview: Array<{ label: string; value: string }>;
  reviewStatus: string;
  expectedUpdate: string;
  outcomes: string[];
  nextSteps: string[];
}

export const aiRerouteRfqRecords: ReadonlyArray<AiRerouteRfqDetailData> = [
  {
    id: 'AI19823',
    createdAtLabel: 'Mar 14, 2026 10:01 AM',
    title: 'Angus Cattle (In-Transit Purchese)',
    subtitle: 'For GoX',
    requestTypeLabel: 'AIT Rerout Request',
    details: [
      { label: 'Livestock', value: 'Angus Cattle ' },
      { label: 'Headcounts', value: '80' },
      { label: 'Current Location', value: 'Kanas (Approx)' },
      { label: 'Original Route', value: 'Texass -- Illinois' },
      { label: 'Requested Delivery', value: 'Chiago, Illinois' },
    ],
    tags: [
      { label: 'Under GoX Review', tone: 'review' },
      { label: 'AIT Request', tone: 'neutral' },
      { label: 'Intent Fee Paid', tone: 'warning' },
    ],
    expiryLabel: 'Expiring in 6 days',
    statusLabel: 'Under GoX Review',
    requestDate: 'Mar 15, 2026',
    intentFee: '$220',
    distanceDeviation: '93 miles',
    oldRoute: {
      city: 'Springfields, Illinois',
      yard: 'Farm Logistic Center',
    },
    newRoute: {
      city: 'Madison, Wisconsin',
      yard: 'Blue Harvest Farms',
    },
    routeChangeLabel: '+92 miles',
    routeWithinLabel: 'Within Allowed Reroute Radius (150 miles)',
    shipmentOverview: [
      { label: 'Livestock', value: 'Angus Cattle' },
      { label: 'Breed', value: 'Black Angus' },
      { label: 'Headcount', value: '80' },
      { label: 'Weight Range', value: '450-500 KG' },
      { label: 'Current Location', value: 'Kansas (Approx)' },
      { label: 'Health Certificate', value: 'Verified' },
    ],
    reviewStatus: 'Under Review',
    expectedUpdate: 'Estimated decision time: 12-24 hours',
    outcomes: [
      'Approved',
      'Approved with freight adjustment',
      'Rejected',
    ],
    nextSteps: ['Proceed to Escrow', 'Review new costs', 'Intent fee refunded'],
  },
];

export const getAiRerouteRfqById = (id: string) => {
  return (
    aiRerouteRfqRecords.find((item) => item.id === id) || aiRerouteRfqRecords[0]
  );
};
