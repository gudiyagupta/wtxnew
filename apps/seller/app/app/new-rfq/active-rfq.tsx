'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import styles from './active-rfq.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/seller/components/new-rfq/rfq-toolbar';
import {
  AmountRangeFilter,
  PostedTimeFilter,
  PostedTimePreset,
  PostedTimeRange,
  RfqCard,
  RfqItem,
  RfqStatus,
} from '@wtx/shared/ui';
import { GET_COMBINED_RFQS } from 'apps/seller/graphql/queries/rfq';
import Cookies from 'js-cookie';
import { Spinner } from '@wtx/shared/ui';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';
import CenteredLoader from 'apps/seller/components/spinner/CenteredLoader';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import { getKycStatus } from 'apps/seller/utils';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';

type SortKey = 'NEW_TO_OLD' | 'OLD_TO_NEW';

// Type for GraphQL response items (SellerOpenRFQ or SellerInvitedRFQ)
type GraphQLRfqItem = {
  id: string;
  productName: string;
  buyerName: string;
  detailRequirements?: string | null;
  additionalNotes?: string | null;
  preferredLocation?: string[] | null;
  status: string;
  expiryDate?: string | null;
  createdAt: string;
  currentBids?: number | null;
  quoteSenderIds?: string[] | null;
  typename?: string;
};

// Mapping function to transform GraphQL response to RfqItem
export const mapGraphQLRfqToRfqItem = (item: any): RfqItem => {
  // Normalize status to match RfqStatus type based on typename
  const normalizeStatus = (
    status: string | undefined,
    typename?: string
  ): RfqStatus => {
    // Use typename as primary source for determining status
    if (typename) {
      const normalizedTypeName = typename.toLowerCase();
      if (normalizedTypeName === 'invitedrfq') {
        return 'Invited';
      }
      if (normalizedTypeName === 'openrfq') {
        return 'Open';
      }
    }

    // Fallback to status field if typename is not available
    if (!status) {
      return 'Open';
    }

    const normalized = status.toLowerCase();

    // Map "Raised" status to "Open" (Raised RFQs are open for quotes)
    if (normalized === 'raised') {
      return 'Open';
    }

    if (normalized === 'open' || normalized === 'invited') {
      return normalized === 'open' ? 'Open' : 'Invited';
    }

    if (['draft', 'pending', 'awarded', 'expired'].includes(normalized)) {
      return normalized as RfqStatus;
    }

    // Default to 'Open' if status doesn't match
    return 'Open';
  };

  // Safely extract values with proper fallbacks
  const mappedItem: RfqItem = {
    id: String(item?.id || ''),
    title: String(item?.productName || ''),
    buyer: String(item?.buyerName || ''),
    buyerId: item?.buyerId || '',
    preferredLocation: String(item?.preferredLocation || ''),
    description: String(
      item?.detailRequirements || item?.additionalNotes || ''
    ),
    status: normalizeStatus(item?.status, item?.typename),
    expiresOn: item?.expiryDate ? String(item.expiryDate) : undefined,
    createdAt: String(item?.createdAt || ''),
    metrics: {
      views: Number(item?.totalView) || 0,
      replies: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
      quotations: item?.totalNewQuote || 0,
    },
  };

  return mappedItem;
};

// Helper function to map array of GraphQL items
export const mapGraphQLRfqsToRfqItems = (
  items: GraphQLRfqItem[]
): RfqItem[] => {
  return items.map(mapGraphQLRfqToRfqItem);
};

interface ActiveRfqProps {
  rfqs?: RfqItem[];
}

type StatusFilterType = 'all' | 'OpenRFQ' | 'InvitedRFQ';

const statusOptions: FilterOption<StatusFilterType>[] = [
  { label: 'All Status', value: 'all' },
  { label: 'Open RFQ', value: 'OpenRFQ' },
  { label: 'Invited RFQ', value: 'InvitedRFQ' },
];

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Latest To Oldest', value: 'NEW_TO_OLD' },
  { label: 'Oldest To Latest', value: 'OLD_TO_NEW' },
];

const formatCountLabel = (totalItems: number) => {
  return totalItems > 0 ? `${totalItems} New Request for Quotation` : '';
};

const ActiveRfq = ({ rfqs: propRfqs }: ActiveRfqProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>('all');
  const [sortBy, setSortBy] = useState<SortKey>('NEW_TO_OLD');
  const [postedTimePreset, setPostedTimePreset] =
    useState<PostedTimePreset>('all');
  const [postedTimeRange, setPostedTimeRange] = useState<PostedTimeRange>({
    startDate: null,
    endDate: null,
  });
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false)

  const [alertText, setAlertText] = useState<{
    title: string;
    line1: string;
    line2?: string;
    ctaLabel?: string;
  }>({
    title: 'KYC Verification',
    line1: '',
    line2: '',
    ctaLabel: 'Start',
  })

  // Get seller ID from cookies
  useEffect(() => {
    const sellerId = Cookies.get('userId');
    if (sellerId) {
      setCurrentSeller(sellerId);
    }
  }, []);

  // Calculate pagination values
  const from = currentPage * pageSize;

  // Build query input
  const queryInput = useMemo(() => {
    if (!currentSeller) {
      return null;
    }
    const input: any = {
      status: 'Raised', // Mandatory status
      sort: sortBy,
      size: pageSize,
      sellerId: currentSeller,
      from: from,
    };

    // Add typeName filter if status filter is not 'all'
    if (statusFilter !== 'all') {
      input.typeName = statusFilter;
    }

    // Add search key if search term exists
    if (searchTerm && searchTerm.trim() !== '') {
      input.search = searchTerm.trim();
    }

    if (
      postedTimePreset !== 'all' &&
      postedTimeRange.startDate &&
      postedTimeRange.endDate
    ) {
      const endOfDay = new Date(
        postedTimeRange.endDate.getFullYear(),
        postedTimeRange.endDate.getMonth(),
        postedTimeRange.endDate.getDate(),
        23, 59, 59, 999
      );
      input.createdAt = {
        gte: postedTimeRange.startDate.toISOString(),
        lte: endOfDay.toISOString(),
      };
    }

    if (minAmount || maxAmount) {
      input.overallEstimatedAmount = {
        gte: minAmount ? Number(minAmount) : null,
        lte: maxAmount ? Number(maxAmount) : null,
      };
    }

    return input;
  }, [
    currentSeller,
    sortBy,
    searchTerm,
    pageSize,
    from,
    statusFilter,
    postedTimePreset,
    postedTimeRange,
    minAmount,
    maxAmount,
  ]);

  // Fetch RFQs from GraphQL
  const { data, loading, error, startPolling, stopPolling } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: queryInput,
    },
    skip: !queryInput,
    fetchPolicy: 'network-only',
  });

  // Poll every 30 seconds; stop on unmount to avoid memory leaks
  useEffect(() => {
    if (!queryInput) return;
    startPolling(30000);
    return () => {
      stopPolling();
    };
  }, [queryInput, startPolling, stopPolling]);
  // api - get user details
  const { data: sellerData } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller
    },
    skip: !currentSeller,
    errorPolicy: 'all'
  })
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });


  const SellerDetail = sellerData?.getSellerDetailsById?.data;

  // Map GraphQL data to RfqItem format
  const graphqlRfqs = useMemo(() => {
    // If there's an error, return empty array
    if (error) {
      return [];
    }

    if (!data?.getCombinedRFQs?.items) {
      return [];
    }

    const items = data.getCombinedRFQs.items;
    if (!Array.isArray(items)) {
      return [];
    }

    return mapGraphQLRfqsToRfqItems(items);
  }, [data, error]);

  // Get total count from API
  const totalItems = data?.getCombinedRFQs?.total || 0;

  // Use prop rfqs if explicitly provided, otherwise use GraphQL data
  const rfqs = propRfqs !== undefined ? propRfqs : graphqlRfqs;

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [
    statusFilter,
    sortBy,
    searchTerm,
    postedTimePreset,
    postedTimeRange,
    minAmount,
    maxAmount,
  ]);

  const hasRfqData = rfqs.length > 0;
  // Show no results if: not loading, no data, or there's an error
  const noResults = !loading && (rfqs.length === 0 || error);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.target.value as StatusFilterType);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  const handlePostedTimeChange = (
    preset: PostedTimePreset,
    range?: PostedTimeRange
  ) => {
    setPostedTimePreset(preset);
    if (range) {
      setPostedTimeRange(range);
    }
  };
 const checkOnboardingStatus = () => {
    const isOnboardingComplete = SellerDetail && SellerDetail?.onboardedStatus;
    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'Complete Onboarding',
        line1: 'Please complete your onboarding before sending a quote.',
        line2: 'Click on proceed to continue.',
        ctaLabel: 'Proceed',
      });
      return false;
    }
    return true;
  };

  // Check KYC status
  const checkKycStatus = () => {
    const rawKycFlag = getKycStatus(SellerDetail?.kyc ?? null);
    const isKycDone = !rawKycFlag;
    if (!isKycDone) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'KYC Verification',
        line1: 'Please complete your KYB before sending a quote.',
        line2: 'Click on proceed to continue.',
        ctaLabel: 'Proceed',
      });
      return false;
    }
    return true;
  };

  // Check bank account
  const checkBankAccount = () => {
    const isBankAccountAdded = SellerDetail && SellerDetail?.isAccountAdded;
    if (!isBankAccountAdded && !bankListData?.fetchPlaidDetail?.accounts) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'Add Bank Account',
        line1: 'Please add your bank account before sending a quote.',
        line2: 'Click on proceed to continue.',
        ctaLabel: 'Proceed',
      });
      return false;
    }
    return true;
  };

  // Combined check for all validations
  const validateBeforeSubmit = () => {
    // First check onboarding
    if (!checkOnboardingStatus()) return false;
    // Then check KYC
    if (!checkKycStatus()) return false;
    // Then check bank account
    if (!checkBankAccount()) return false;
    return true;
  };

  const handleSubmitQuotation = (rfqId: string, type: 'open' | 'invited') => {
    console.log("type", type);
    console.log("rfqId", rfqId);
    if (rfqId) {
     const isAllowed: boolean = validateBeforeSubmit();
      if (isAllowed) {
        if (type === 'invited') {
          window.location.href = `/app/invited-rfq-submit-quote/${rfqId}`;
        } else {
          window.location.href = `/app/open-rfq-quote-form/${rfqId}`;
        }
      }

    }
  };

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        {/* <h1 className={styles.sectionHeading}>{totalItems} Request for Quotation</h1> */}
        <header className={styles.header}>
          <div>
            <h3 className={styles.pageTitle}>{formatCountLabel(totalItems)}</h3>
          </div>
        </header>

        <RfqToolbar
          styles={styles}
          placeholder='Search by RFQ ID or Name'
          searchValue={searchTerm}
          onSearchChange={handleSearchChange}
          statusValue={statusFilter}
          onStatusChange={handleStatusChange}
          statusOptions={statusOptions}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
          extraFilter={
            <>
              <PostedTimeFilter
                label="Posted Time"
                value={postedTimePreset}
                customRange={postedTimeRange}
                onChange={handlePostedTimeChange}
              />
              <AmountRangeFilter
                label="Overall Expected Amount"
                minValue={minAmount}
                maxValue={maxAmount}
                onMinChange={setMinAmount}
                onMaxChange={setMaxAmount}
              />
            </>
          }
        />

        {loading ? (
          <div className={styles.loadingContainer}>
            <CenteredLoader />
          </div>
        ) : (
          <>
            {rfqs?.length > 0 ? (
              <>
                <>
                  <div className={`${styles.rfqGrid} cursor-pointer `}>
                    {rfqs.map((rfq) => (
                      <RfqCard
                        key={rfq.id}
                        rfq={rfq}
                        onSubmitQuotation={handleSubmitQuotation}
                        showMoreOptions={false}
                      />
                    ))}
                  </div>
                  {!propRfqs && totalItems > pageSize && (
                    <CustomPaginationSeller
                      totalItems={totalItems}
                      currentPage={currentPage}
                      pageSize={pageSize}
                      onPageChange={handlePageChange}
                    />
                  )}
                </>
              </>
            ) : (
              <>
                <div className={styles.emptyResult}>
                  <h2 className={styles.emptyResultTitle}>
                    No active RFQ
                  </h2>
                </div>
              </>
            )}
          </>
        )}
        {showOnboardingAlert && (
          <AlertWarningModal
            variant={alertText.title === 'Add Bank Account' ? 'default' : 'kyc'}
            title={alertText.title}
            primaryCtaLabel={alertText.ctaLabel || 'Start'}
            handleAlert={() => {
              SetShowOnboardingAlert(false)
                SetShowOnboardingAlert(false);
              // If it's bank account check, open bank drawer on profile
              if (alertText.title === 'Add Bank Account') {
                window.location.href = '/app/profile?openDrawer=bank';
              } else {
                window.location.href = '/app/profile';
              }
            }}
            handleClose={() => {
              SetShowOnboardingAlert(false);
            }}
            textLine1={alertText.line1}
            textLine2={alertText.line2}
          />
        )}
      </div>
    </section>
  );
};

export default ActiveRfq;
