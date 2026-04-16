// ==================== Types & Interfaces ====================

export type TabType = 'Find Product' | 'Connect PO/RFQ' | 'Arrange Transport';

export type RFQType = 'SellerRFQ' | 'TransxRFQ' | 'PpdrRFQ';

export interface AdditionalRequiredProduct {
  productId?: string;
  name?: string;
  sellerPoId?: string;
  orderStatus?: string;
  rfqId?: string;
  quoteId?: string;
  provider?: string;
  seller?: string | null;
  createdAt?: string | null;
  connectedAt?: string | null;
  connectedOrder?: any;
  sourceIndex?: number;
  pendingActionHref?: string;
  disconnectUsingRfqMutation?: boolean;
}

export interface OrderData {
  id?: string;
  poType?: string;
  PoType?: string;
  ppdPo?: {
    poId?: string;
  };
  additionalRequiredProduct?: AdditionalRequiredProduct[];
  quote?: {
    additionalRequiredProduct?: AdditionalRequiredProduct[];
  };
  sellerOrderDetails?: Array<{
    id: string;
    productId?: string;
    sellerPo?: {
      poId?: string;
      rfqId?: string;
      quoteId?: string;
      date?: string;
    };
    item?: {
      name?: string;
    };
    productName?: string;
    createdAt?: string;
    seller?: {
      businessName?: string;
    };
    orderStatus?: string;
  }>;
  transxOrderDetails?: Array<{
    id?: string;
    rfqId?: string;
    transxPo?: {
      rfqId?: string;
    };
  }>;
  transxRfqDetails?: Array<{
    id?: string;
    rfqId?: string;
    title?: string;
    name?: string;
    createdAt?: string;
    updatedAt?: string;
    connectedAt?: string;
  }>;
  rfqType?: string;
}

export interface RFQData {
  id: string;
  poId?: string;
  __typename?: RFQType;
  productName?: string;
  title?: string;
  createdAt?: string;
  sellerName?: string;
  tranxName?: string;
  status?: string;
  orderStatus?: string;
  packageCount?: string | number;
  canBeConnected?: boolean;
}

export interface FormattedRFQ {
  id: string;
  rfqId: string;
  projectHeading: string;
  postedDate: string;
  vendor: string;
  status: string;
  hasStatus: boolean;
  rfqData: RFQData;
  tabType: TabType;
}

export interface MaterialProvisioningCardProps {
  orderData: OrderData;
  refetchOrderDetails?: () => void;
}

export interface MaterialProvisioningCardContentProps {
  materialName: string;
  productIdIndex: number;
  ppdPoId: string;
  orderData: OrderData;
  expandedAccordions: Record<string, boolean>;
  setExpandedAccordions: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  onPendingAction: (poId: string) => void;
  onChangeAction: (item: AdditionalRequiredProduct, productIndex: number) => void;
  refetchOrderDetails?: () => void;
}

export interface TabButtonProps {
  label: TabType;
  isActive: boolean;
  onClick: () => void;
}

export interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  onSearch?: () => void;
  showSearchIcon?: boolean;
  showSearchButton?: boolean;
  showFilters?: boolean;
  actionButtons?: React.ReactNode;
  statusFilter?: StatusFilter;
  onStatusFilterChange?: (value: StatusFilter) => void;
  datePreset?: DatePresetKey;
  onDatePresetChange?: (preset: DatePresetKey) => void;
}

export interface RFQTableRowProps {
  rfq: RFQData;
  formatted: FormattedRFQ;
  isSelected: boolean;
  onSelect: () => void;
  showBoxCount?: boolean;
}

export interface RFQTableProps {
  rfqs: RFQData[];
  loading: boolean;
  selectedOrders: FormattedRFQ[];
  onSelectRFQ: (rfq: RFQData) => void;
  formatRFQ: (rfq: RFQData) => FormattedRFQ;
  showBoxCount?: boolean;
  emptyMessage: string;
  loadingMessage: string;
}

export interface PendingActionListProps {
  materials: AdditionalRequiredProduct[];
  orderData?: OrderData;
  onPendingAction: (poId: string) => void;
  onChangeOrder: (item: AdditionalRequiredProduct, productIndex: number) => void;
}

export type StatusFilter = 'all' | 'Raised' | 'Ongoing' | 'Cancelled' | 'Accepted';
export type DatePresetKey = 'all' | 'today' | 'this_week' | 'this_month';

