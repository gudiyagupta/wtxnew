'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import styles from './active-rfq.module.css';
import {
  FilterOption,
  RfqToolbar,
} from 'apps/ppd/components/new-rfq/rfq-toolbar';
import {
  AmountRangeFilter,
  PostedTimeFilter,
  PostedTimePreset,
  PostedTimeRange,
  RfqCard,
  Spinner,
} from '@wtx/shared/ui';
import { RfqItem, RfqStatus } from 'apps/ppd/components/new-rfq/types';
import { GET_COMBINED_RFQS } from 'apps/ppd/graphql/queries/rfq';
import { GET_USER_DATA, FETCH_BANK_LIST } from 'apps/ppd/graphql/queries/index';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';
import InlineAlertBanner from 'apps/ppd/components/modal/InlineAlertBanner';
import BankDetailsModal from 'apps/ppd/components/modal/BankDetailModal';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import { KycStatus } from 'apps/ppd/utils';
import moment from 'moment';

type SortKey = 'NEW_TO_OLD' | 'OLD_TO_NEW';
type HiddenAmountFilterKey = 'all';

// Type for GraphQL response items (SellerOpenRFQ or SellerInvitedRFQ)
type GraphQLRfqItem = {
  id: string;
  productName: string;
  buyerName: string;
  detailRequirements?: string | null;
  additionalNotes?: string | null;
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
    buyerId: String(item?.buyerId || ''),
    description: String(
      item?.detailRequirements || item?.additionalNotes || ''
    ),
    status: normalizeStatus(item?.status, item?.typename),
    expiresOn: item?.expiryDate ? String(item.expiryDate) : undefined,
    createdAt: String(item?.createdAt || ''),
    metrics: {
      views: Number(item?.currentBids) || 0,
      replies: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
      quotations: Array.isArray(item?.quoteSenderIds)
        ? item.quoteSenderIds.length
        : 0,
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

const sortOptions: FilterOption<SortKey>[] = [
  { label: 'Latest To Oldest', value: 'NEW_TO_OLD' },
  { label: 'Oldest To Latest', value: 'OLD_TO_NEW' },
];

const hiddenAmountOptions: FilterOption<HiddenAmountFilterKey>[] = [
  { label: 'Overall Estimated Amount', value: 'all' },
];

const formatCountLabel = (count: number) => {
  if (count === 0) {
    return 'New Request for Quotation';
  }
  return `${count} New Request${count === 1 ? '' : 's'
    } for Quotation`;
};

const ActiveRfq = ({ rfqs: propRfqs }: ActiveRfqProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('NEW_TO_OLD');
  const [postedTimePreset, setPostedTimePreset] =
    useState<PostedTimePreset>('all');
  const [postedTimeRange, setPostedTimeRange] = useState<PostedTimeRange>({
    startDate: null,
    endDate: null,
  });
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [currentPPD, setCurrentPPD] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [showOnboardingAlert, setShowOnboardingAlert] = useState(false);
  const [showBankAlert, setShowBankAlert] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [pendingRfqId, setPendingRfqId] = useState<string | null>(null);
  const [countriesList, setCountriesList] = useState<any[]>([]);


  // Get PPD ID from cookies
  useEffect(() => {
    const ppdId = Cookies.get('userId');
    if (ppdId) {
      setCurrentPPD(ppdId);
    }
  }, []);

  // Calculate pagination values
  const from = currentPage * pageSize;

  // Build query input
  const queryInput = useMemo(() => {
    if (!currentPPD) {
      return null;
    }
    const input: any = {
      status: 'Raised', // Mandatory status
      sort: sortBy,
      size: pageSize,
      ppdId: currentPPD,
      from: from,
    };

    // Add search key if search term exists
    if (searchTerm && searchTerm.trim() !== '') {
      input.search = searchTerm.trim();
    }

    if (
      postedTimePreset !== 'all' &&
      postedTimeRange.startDate &&
      postedTimeRange.endDate
    ) {
      input.postedTime = {
        gte: moment(postedTimeRange.startDate).startOf('day').toISOString(),
        lte: moment(postedTimeRange.endDate).endOf('day').toISOString(),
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
    currentPPD,
    sortBy,
    searchTerm,
    pageSize,
    from,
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

  // Fetch user data to determine KYB verification status
  const { data: userData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: currentPPD,
    },
    skip: !currentPPD,
  });

  const { data: bankListData } = useQuery(FETCH_BANK_LIST, {
    variables: { userType: 'PPD' },
    context: { clientName: 'plaid' },
    fetchPolicy: 'network-only',
    skip: !currentPPD,
  });

  const isBankAccountAdded =
    userData?.getUser?.data?.isAccountAdded ||
    !!bankListData?.fetchPlaidDetail?.accounts;

  useEffect(() => {
    fetch('https://countriesnow.space/api/v0.1/countries/states')
      .then((r) => r.json())
      .then((result) => {
        const mapped = result?.data?.map((country: any) => ({
          name: country.name,
          label: country.name,
        }));
        setCountriesList(mapped || []);
      })
      .catch(() => { });
  }, []);



  const verificationStatus = userData?.getUser?.data
    ? KycStatus(userData.getUser.data.kyc?.status || '')
    : undefined;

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
    sortBy,
    searchTerm,
    postedTimePreset,
    postedTimeRange.startDate,
    postedTimeRange.endDate,
    minAmount,
    maxAmount,
  ]);

  const hasRfqData = rfqs.length > 0;
  // Show no results if: not loading, no data, or there's an error
  const noResults = !loading && (rfqs.length === 0 || error);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePostedTimeChange = (
    preset: PostedTimePreset,
    range?: PostedTimeRange,
  ) => {
    setPostedTimePreset(preset);
    if (range) {
      setPostedTimeRange(range);
    } else {
      setPostedTimeRange({ startDate: null, endDate: null });
    }
  };

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <h3 className={styles.pageTitle}>{formatCountLabel(totalItems)}</h3>
          </div>
        </header>

        <RfqToolbar
          styles={styles}
          searchValue={searchTerm}
          onSearchChange={handleSearchChange}
          sortValue={sortBy}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
          postedOnValue={postedTimePreset}
          onPostedOnChange={handlePostedTimeChange}
          customPostedOnRange={postedTimeRange}
          amountValue="all"
          onAmountChange={() => undefined}
          amountOptions={hiddenAmountOptions}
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

        {loading && !propRfqs && (
          <div className={styles.loadingContainer}>
            <Spinner show={loading}>
              <div className={styles.loadingText}>Loading RFQs...</div>
            </Spinner>
          </div>
        )}

        {!loading && noResults && !propRfqs && (
          <div className={styles.emptyResult}>
            <h2 className={styles.emptyResultTitle}>No active RFQ</h2>
          </div>
        )}

        {showBankAlert && (
          <InlineAlertBanner
            textLine1="Please add your bank account before sending a quote."
            textLine2="Click on proceed to continue."
            onProceed={() => {
              setShowBankAlert(false);
              setShowBankModal(true);
            }}
            onClose={() => {
              setShowBankAlert(false);
              setPendingRfqId(null);
            }}
          />
        )}



        {!loading && hasRfqData && !noResults && (
          <>
            <div className={styles.rfqGrid}>
              {rfqs.map((rfq) => (
                <RfqCard
                  key={rfq.id}
                  rfq={rfq}
                  verificationStatus={verificationStatus}
                  showMoreOptions={false}
                  onUnverified={() => setShowOnboardingAlert(true)}
                  onSubmitQuotation={(rfqId) => {
                    if (!isBankAccountAdded) {
                      setPendingRfqId(rfqId);
                      setShowBankAlert(true);
                      return;
                    }

                    window.location.href = `/app/new-rfq-details/${rfqId}`;
                  }}
                  onMenuClick={(rfqId, e) => {
                    e.stopPropagation();
                    // TODO: Implement menu dropdown functionality
                  }}
                />
              ))}
            </div>
            {!propRfqs && totalItems > pageSize && (
              <CustomPaginationPPD
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
      {showOnboardingAlert && (
        <AlertWarningModal
          textLine1="Please complete your onboarding."
          textLine2="To complete onboarding, please click Yes."
          handleAlert={() => {
            setShowOnboardingAlert(false);
            window.location.href = '/app/profile';
          }}
          handleClose={() => setShowOnboardingAlert(false)}
        />
      )}

      {showBankModal && (
        <BankDetailsModal
          onClose={() => {
            setShowBankModal(false);
            setPendingRfqId(null);
          }}
          countriesList={countriesList}
          isAccountAdded={userData?.getUser?.data?.isAccountAdded ?? false}
          refetchUserDetails={() => {
            if (pendingRfqId) {
              window.location.href = `/app/new-rfq-details/${pendingRfqId}`;
            }
          }}
        />
      )}

    </section>
  );
};

export default ActiveRfq;
