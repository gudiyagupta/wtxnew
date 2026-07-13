export const EMPTY_STATE_MESSAGES = {
  newRfq: {
    description:
      "We couldn't find any RFQs matching your current criteria. New RFQs will appear here when available."
  },
  ongoingRfq: {
    description:
      "We couldn't find any ongoing RFQs matching your current criteria. Ongoing RFQs will appear here when available."
  },
  activeOrder: {
    description:
      "We couldn't find any active orders matching your current criteria. Active orders will appear here when available."
  },
  completedOrder: {
    description:
      "We couldn't find any completed orders matching your current criteria. Completed orders will appear here when available."
  },
  orders: {
    description:
      "We couldn't find any orders matching your current criteria. Orders will appear here when available."
  },
  quotations: {
    description:
      "We couldn't find any quotations matching your current criteria. Quotations will appear here when available."
  },
  transactions: {
    description:
      "We couldn't find any transactions matching your current criteria. Transactions will appear here when available."
  },
  reviews: {
    description:
      "We couldn't find any reviews matching your current criteria. Reviews will appear here when available."
  },
  training: {
    description:
      "We couldn't find any training resources matching your current criteria. Resources will appear here when available."
  },
  disputes: {
    description:
      "We couldn't find any disputes matching your current criteria. Disputes will appear here when available."
  },
  products: {
    description:
      "We couldn't find any products matching your current criteria. Products will appear here when available."
  },
  services: {
    description:
      "You haven't added any services yet. Create a service to start offering your capabilities to buyers."
  },
  aitReroute: {
    description:
      "We couldn't find any AIT reroute requests matching your current criteria. Reroute requests will appear here when available."
  },
  disputedOrders: {
    description:
      "We couldn't find any cancelled or disputed orders matching your current criteria. They will appear here when available."
  },
  livestockInTransit: {
    description:
      "We couldn't find any in-transit livestock orders matching your current criteria. In-transit orders will appear here when available."
  },
  noSearchResults: {
    description:
      'No results match your search or filters. Try a different keyword or clear the filters to see everything.'
  }
} as const;
