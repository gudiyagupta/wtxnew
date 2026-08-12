'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './active-rfq.module.css';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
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
  SkeletonBone,
  EmptyState,
  EMPTY_STATE_MESSAGES,
  PayxBankAccountRequiredModal,
} from '@wtx/shared/ui';
import { RfqCardSkeletonList } from 'apps/seller/components/new-rfq/rfq-card-skeleton';
import { GET_COMBINED_RFQS } from 'apps/seller/graphql/queries/rfq';
import { SET_SELLER_SERVICE_LOCATION } from 'apps/seller/graphql/mutation/rfq';
import Cookies from 'js-cookie';
import CustomPaginationSeller from 'apps/seller/components/pagination/CustomPaginationSeller';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { FETCH_PAYMENT_DETAILS } from 'apps/seller/graphql/queries/new-rfq';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import PayXLoginModal from 'apps/seller/components/modal/PayXLoginModal';
import { getKycStatus } from 'apps/seller/utils';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';
import { listSoftenVariants, cardExitVariants, zeroResultsVariants, paginationVariants, pageEnterVariants, pageChildVariants, contentRevealVariants } from 'apps/seller/utils/motionVariants';
import LocationSelectModal, { LocationState } from 'apps/seller/components/LocationSelectModal';
import { fetchCountriesStates } from 'apps/seller/utils/address';

type SortKey = 'NEW_TO_OLD' | 'OLD_TO_NEW';
type LocationFilterType = 'NEAR_ME' | 'SAME_STATE' | 'SAME_COUNTRY' | 'INTERNATIONAL' | 'COUNTRY' | 'MANUAL';
type CountryOption = { code: string; name: string };

interface LocationFilterInput {
  type: LocationFilterType;
  countryCode?: string;
  countryName?: string;
  state?: string;
  city?: string;
  postalCode?: string;
  searchText?: string;
  lat?: number;
  lon?: number;
  radiusKm?: number;
}


interface LocationFilterInput {
  type: LocationFilterType;
  countryCode?: string;
  countryName?: string;
  state?: string;
  city?: string;
  postalCode?: string;
  searchText?: string;
  lat?: number;
  lon?: number;
  radiusKm?: number;
}


//Type for GraphQL response items (SellerOpenRFQ or SellerInvitedRFQ)
type GraphQLRfqItem = {
  id: string;
  productName: string;
  buyerName: string;
  detailRequirements?: string | null;
  additionalNotes?: string | null;
  preferredLocation?: string[] | null;
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[] | null;
  status: string;
  expiryDate?: string | null;
  createdAt: string;
  currentBids?: number | null;
  quoteSenderIds?: string[] | null;
  typename?: string;
};

// Mapping function to transform GraphQL response to RfqItem
export const mapGraphQLRfqToRfqItem = (
  item: any,
  isAiRecommended = false
): RfqItem => {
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
    preferredLocationDetails: Array.isArray(item?.preferredLocationDetails) && item.preferredLocationDetails.length > 0
      ? item.preferredLocationDetails.map((d: any) => ({ city: d?.city || '', state: d?.state || '', country: d?.country || '' }))
      : undefined,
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
    matchScorePercent:
      typeof item?.recommendationScore === 'number'
        ? Math.round(item.recommendationScore * 100)
        : undefined,
    isAiRecommended,
    oversellRisk: isAiRecommended
      ? typeof item?.oversellRisk === 'boolean'
        ? item.oversellRisk
        : null
      : undefined,
    recommendationBadge: isAiRecommended
      ? item?.recommendationBadge ?? null
      : undefined,
  };

  return mappedItem;
};

// Helper function to map array of GraphQL items
export const mapGraphQLRfqsToRfqItems = (
  items: GraphQLRfqItem[],
  isAiRecommended = false
): RfqItem[] => {
  return items.map((item) => mapGraphQLRfqToRfqItem(item, isAiRecommended));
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
  const router = useRouter();
  const [hasFetched, setHasFetched] = useState(false);
  const [displayedRfqs, setDisplayedRfqs] = useState<RfqItem[]>([]);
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
  const [showKybModal, setShowKybModal] = useState<boolean>(false)
  // No location filter by default — only set once the user applies a location
  // (via Set/Change Location) or picks a quick filter. Reset restores this state.
  const [locationFilter, setLocationFilter] = useState<LocationFilterInput | null>(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [activeQuickFilter, setActiveQuickFilter] = useState<LocationFilterType | null>(null);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [countrySearch, setCountrySearch] = useState('');
  const [pendingCountries, setPendingCountries] = useState<string[]>([]);
  const [aiRecommended, setAiRecommended] = useState(false);
  const [recommendedRfqPage, setRecommendedRfqPage] = useState(0);
  const [otherRfqPage, setOtherRfqPage] = useState(0);
  const [isResettingLocation, setIsResettingLocation] = useState(false);
  const [resetRefetchTick, setResetRefetchTick] = useState(0);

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

  const debouncedSearch = useDebounce(searchTerm, 800);

  // Get seller ID from cookies
  useEffect(() => {
    const sellerId = Cookies.get('userId');
    if (sellerId) {
      setCurrentSeller(sellerId);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadCountries = async () => {
      const countries = await fetchCountriesStates();
      if (!isMounted) return;

      const options = Array.isArray(countries)
        ? countries
            .map((country: any) => ({
              code: String(country?.iso2 || '').trim(),
              name: String(country?.label || '').trim(),
            }))
            .filter((country: CountryOption) => country.code && country.name)
            .sort((a: CountryOption, b: CountryOption) =>
              a.name.localeCompare(b.name)
            )
        : [];

      setCountryOptions(options);
    };

    loadCountries();

    return () => {
      isMounted = false;
    };
  }, []);

  // Calculate pagination values
  const from = currentPage * pageSize;

  // Build query input
  const queryInput = useMemo(() => {
    if (!currentSeller) {
      return null;
    }

    // Filters shared by both normal and AI-recommended modes.
    const filters: any = {};

    // Add typeName filter if status filter is not 'all'
    if (statusFilter !== 'all') {
      filters.typeName = statusFilter;
    }

    // Add search key if search term exists
    if (debouncedSearch && debouncedSearch.trim() !== '') {
      filters.search = debouncedSearch.trim();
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
      filters.createdAt = {
        gte: postedTimeRange.startDate.toISOString(),
        lte: endOfDay.toISOString(),
      };
    }

    if (minAmount || maxAmount) {
      filters.overallEstimatedAmount = {
        gte: minAmount ? Number(minAmount) : null,
        lte: maxAmount ? Number(maxAmount) : null,
      };
    }

    if (selectedCountries.length > 0) {
      filters.countries = selectedCountries.map((code) => countryOptions.find((o) => o.code === code)?.name || code);
    } else if (locationFilter && locationFilter.type !== 'MANUAL' && locationFilter.type !== 'COUNTRY') {
      filters.quickFilter = locationFilter.type;
    }

    if (aiRecommended) {
      // Recommended results are ranked by AI match score on the backend, so
      // the date sort is fixed and pagination is handled client-side per
      // bucket. All other dropdown filters still apply.
      return {
        status: 'Raised',
        sort: 'NEW_TO_OLD',
        sellerId: currentSeller,
        recommended: true,
        ...filters,
      };
    }

    return {
      status: 'Raised', // Mandatory status
      sort: sortBy,
      size: pageSize,
      sellerId: currentSeller,
      from: from,
      ...filters,
    };
  }, [
    currentSeller,
    sortBy,
    debouncedSearch,
    pageSize,
    from,
    statusFilter,
    postedTimePreset,
    postedTimeRange,
    minAmount,
    maxAmount,
    locationFilter,
    aiRecommended,
    selectedCountries,
    countryOptions,
  ]);

  // Fetch RFQs from GraphQL
  const { data, loading, error, startPolling, stopPolling, refetch: refetchRfqs } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: queryInput,
    },
    skip: !queryInput,
    fetchPolicy: 'network-only',
    onCompleted: () => setHasFetched(true),
    onError: () => setHasFetched(true),
  });

  // Poll every 30 seconds; stop on unmount to avoid memory leaks
  useEffect(() => {
    if (!queryInput) return;
    startPolling(30000);
    return () => {
      stopPolling();
    };
  }, [queryInput, startPolling, stopPolling]);

  // Reset clears locationFilter/selectedCountries, but if neither was actually
  // set (e.g. a location was saved without ever tapping a quick filter),
  // queryInput comes out unchanged and Apollo has nothing to auto-refetch —
  // leaving the button stuck on "Resetting...". Refetch explicitly instead
  // (that always hits the network); resetRefetchTick only bumps once the
  // location state has actually been cleared, so this reads the settled queryInput.
  useEffect(() => {
    if (resetRefetchTick === 0) return;
    let cancelled = false;
    refetchRfqs().finally(() => {
      if (!cancelled) setIsResettingLocation(false);
    });
    return () => {
      cancelled = true;
    };
  }, [resetRefetchTick]);
  // api - get user details
  const { data: sellerData, refetch: refetchSellerData } = useQuery(GET_USER_DETAILS, {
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
  const [setSellerServiceLocation] = useMutation(SET_SELLER_SERVICE_LOCATION);

  // Pre-payment readiness check (sender-only: backend derives sender from token).
  // Gates the quotation flow: navigate only when the backend returns an empty
  // message; otherwise surface the message via toast.
  const [fetchPaymentDetails] = useLazyQuery(FETCH_PAYMENT_DETAILS, {
    fetchPolicy: 'network-only',
  });
  // Tracks which RFQ's Submit Quotation is currently in flight (loading state).
  const [submittingRfqId, setSubmittingRfqId] = useState<string | null>(null);
  // PayX not-linked prompt: confirm popup -> PayX login modal.
  const [showPayxLinkAlert, setShowPayxLinkAlert] = useState(false);
  const [showBankAccountRequired, setShowBankAccountRequired] = useState(false);
  const [showPayxLoginModal, setShowPayxLoginModal] = useState(false);
  // RFQ to resume once the PayX account is linked.
  const [payxPending, setPayxPending] = useState<
    { rfqId: string; type: 'open' | 'invited' } | null
  >(null);
  // PayX not-linked message from fetchPaymentDetails (shown in the prompt).
  const [payxLinkMessage, setPayxLinkMessage] = useState('');

  const sellerLocation: LocationState | null = useMemo(() => {
    // Prefer saved serviceLocation over registrationInformation/address
    const svc = SellerDetail?.serviceLocation;
    if (svc?.country || svc?.state) {
      const label = [svc.city, svc.state, svc.country].filter(Boolean).join(', ');
      return {
        label: label || svc.country || svc.state,
        countryCode: svc.country,
        countryName: svc.country,
        state: svc.state || '',
        city: svc.city,
      } as LocationState & { countryName?: string };
    }

    const address = SellerDetail?.address || {};
    const registration = SellerDetail?.registrationInformation || {};
    const countryCode = address.countryCode || registration.countryCode || '';
    const countryName = address.country || registration.country || '';
    const state = address.state || registration.state || '';
    const city = address.city || registration.city || '';
    const label = [city, state, countryName || countryCode]
      .filter(Boolean)
      .join(', ');

    if (!label && !countryCode && !countryName && !state) return null;

    return {
      label: label || countryCode || state,
      countryCode,
      countryName,
      state,
      lat: address.latitude ? Number(address.latitude) : undefined,
      lon: address.longitude ? Number(address.longitude) : undefined,
    } as LocationState & { countryName?: string };
  }, [SellerDetail]);

  const applyLocationFilter = (
    nextFilter: LocationFilterInput | null,
    label = '',
    quickFilter: LocationFilterType | null = null
  ) => {
    setLocationFilter(nextFilter);
    setLocationLabel(label);
    setActiveQuickFilter(quickFilter);
    setCurrentPage(0);
  };

  const handleQuickFilter = (filterType: LocationFilterType) => {
    if (activeQuickFilter === filterType) {
      setSelectedCountries([]);
      applyLocationFilter(null, '', null);
      return;
    }

    const effectiveLabel = locationLabel || sellerLocation?.label || '';
    const effectiveCountry = locationFilter?.countryName || sellerLocation?.countryName || sellerLocation?.countryCode || '';
    const effectiveState = locationFilter?.state || sellerLocation?.state || '';
    const effectiveCity = locationFilter?.city || sellerLocation?.city || '';

    setSelectedCountries([]);

    if (filterType === 'INTERNATIONAL') {
      if (!effectiveCountry) {
        setShowLocationModal(true);
        return;
      }
      applyLocationFilter({ type: 'INTERNATIONAL' }, '', 'INTERNATIONAL');
      return;
    }
    if (filterType === 'SAME_COUNTRY') {
      if (!effectiveCountry) {
        setShowLocationModal(true);
        return;
      }
      applyLocationFilter({ type: 'SAME_COUNTRY', countryName: effectiveCountry }, effectiveLabel, 'SAME_COUNTRY');
      return;
    }
    if (filterType === 'SAME_STATE') {
      if (!effectiveState) {
        setShowLocationModal(true);
        return;
      }
      applyLocationFilter({ type: 'SAME_STATE', countryName: effectiveCountry, state: effectiveState }, effectiveLabel, 'SAME_STATE');
      return;
    }
    // NEAR_ME
    if (!effectiveLabel) {
      setShowLocationModal(true);
      return;
    }
    applyLocationFilter({ type: 'NEAR_ME', countryName: effectiveCountry, state: effectiveState, city: effectiveCity, radiusKm: 100 }, effectiveLabel, 'NEAR_ME');
  };

  const handleCountryToggle = (code: string) => {
    setPendingCountries((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleApplyLocation = (location: LocationState) => {
    const city = location.city || '';
    const state = location.state || '';
    const country = location.countryName || location.countryCode || '';
    const hasCoordinates = location.lat != null && location.lon != null;

    if (city || state || country) {
      setSellerServiceLocation({
        variables: {
          sellerId: currentSeller,
          input: {
            city,
            state,
            country,
            source: hasCoordinates ? 'AUTO_DETECT' : 'MANUAL',
          },
        },
      }).then(() => {
        refetchSellerData();
        // queryInput's quickFilter only encodes the filter *type*
        // (NEAR_ME/SAME_STATE/SAME_COUNTRY), not the actual location — so
        // re-applying the same category with a different country/state
        // leaves the Apollo variables unchanged and it silently skips the
        // network call. Force it explicitly once the new location is saved.
        refetchRfqs();
      }).catch(() => {});
    }

    if (location.searchText?.trim()) {
      setSelectedCountries([]);
      setActiveQuickFilter(null);
      applyLocationFilter(
        {
          type: 'MANUAL',
          searchText: location.searchText.trim(),
        },
        location.label,
        null
      );
      setShowLocationModal(false);
      return;
    }

    // Just save the location — don't auto-activate a quick filter (Near Me/
    // Same State/Same Country). Filtering only kicks in when the seller
    // explicitly taps one of the Quick Filter chips.
    setSelectedCountries([]);
    applyLocationFilter(null, location.label, null);
    setShowLocationModal(false);
  };

  const handleResetLocation = async () => {
    setIsResettingLocation(true);
    try {
      // Clear the saved location server-side — getCombinedRFQs resolves quickFilter
      // categories (NEAR_ME/SAME_COUNTRY/...) from this stored location, so leaving
      // it set would let those keep narrowing results even with no filter selected here.
      await setSellerServiceLocation({
        variables: {
          sellerId: currentSeller,
          input: { city: '', state: '', country: '', source: 'MANUAL' },
        },
      });
      setSelectedCountries([]);
      setLocationFilter(null);
      setLocationLabel('');
      setActiveQuickFilter(null);
      setCurrentPage(0);
      refetchSellerData();
      setResetRefetchTick((tick) => tick + 1);
    } catch {
      setIsResettingLocation(false);
    }
  };

  const handleCheckOnboarding = () => {
    const isBankAccountAdded = SellerDetail && SellerDetail?.isAccountAdded
    if (!isBankAccountAdded && !bankListData?.fetchPlaidDetail?.accounts) {
      SetShowOnboardingAlert(true)
      setAlertText({
        title: 'Add Bank Account',
        line1: 'Please add your bank account before sending a quote.',
        line2: 'Click on proceed to continue.',
        ctaLabel: 'Proceed',
      })
      return false
    }
    return true
  }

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

  // Commit new results to display state only when data arrives — never clear during a refetch.
  // This mirrors Active Order's onCompleted pattern and keeps stale cards visible while
  // isSoftening dims them, preventing skeleton flash on search/filter/refresh.
  useEffect(() => {
    if (!loading && hasFetched) {
      setDisplayedRfqs(error ? [] : graphqlRfqs);
    }
  }, [graphqlRfqs, loading, hasFetched, error]);

  // AI Recommended mode: separate recommended_rfqs and other_rfqs
  const recommendedRfqs = useMemo(() => {
    if (!aiRecommended) return [];
    const items = data?.getCombinedRFQs?.recommended_rfqs;
    if (!Array.isArray(items)) return [];
    return mapGraphQLRfqsToRfqItems(items, true);
  }, [data, aiRecommended]);

  const otherRfqs = useMemo(() => {
    if (!aiRecommended) return [];
    const dedicated = data?.getCombinedRFQs?.other_rfqs;
    if (Array.isArray(dedicated) && dedicated.length > 0) {
      return mapGraphQLRfqsToRfqItems(dedicated);
    }
    // Fallback: if other_rfqs not populated, show all items in this section
    const fallback = data?.getCombinedRFQs?.items;
    if (!Array.isArray(fallback)) return [];
    return mapGraphQLRfqsToRfqItems(fallback);
  }, [data, aiRecommended]);

  const pagedRecommendedRfqs = useMemo(
    () =>
      recommendedRfqs.slice(
        recommendedRfqPage * pageSize,
        (recommendedRfqPage + 1) * pageSize
      ),
    [recommendedRfqs, recommendedRfqPage, pageSize]
  );

  const pagedOtherRfqs = useMemo(
    () => otherRfqs.slice(otherRfqPage * pageSize, (otherRfqPage + 1) * pageSize),
    [otherRfqs, otherRfqPage, pageSize]
  );

  useEffect(() => {
    if (recommendedRfqPage === 0) return;

    const maxPageIndex = Math.max(0, Math.ceil(recommendedRfqs.length / pageSize) - 1);
    if (recommendedRfqPage > maxPageIndex) {
      setRecommendedRfqPage(maxPageIndex);
    }
  }, [recommendedRfqs.length, recommendedRfqPage, pageSize]);

  const emptyStateContext = data?.getCombinedRFQs?.emptyStateContext;

  const otherAvailableRFQs = useMemo(() => {
    const items = data?.getCombinedRFQs?.otherAvailableRFQs;
    if (!Array.isArray(items)) return [];
    return mapGraphQLRfqsToRfqItems(items);
  }, [data]);

  const otherAvailableTotal: number = data?.getCombinedRFQs?.otherAvailableTotal || 0;

  // Get total count from API
  const totalItems = data?.getCombinedRFQs?.total || 0;

  // Use prop rfqs if explicitly provided, otherwise use stable displayed data
  const rfqs = propRfqs !== undefined ? propRfqs : displayedRfqs;

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
    setRecommendedRfqPage(0);
    setOtherRfqPage(0);
  }, [
    statusFilter,
    sortBy,
    searchTerm,
    postedTimePreset,
    postedTimeRange,
    minAmount,
    maxAmount,
    locationFilter,
    aiRecommended,
  ]);

  const hasRfqData = rfqs.length > 0;
  // queryInput is null until currentSeller resolves — treat that as still loading
  const isInitialising = !currentSeller || !queryInput;
  // Show no results only after a real fetch has completed
  const noResults = !!currentSeller && !loading && hasFetched && (rfqs.length === 0 || !!error);
  // Soften (dim) existing cards during refetch instead of replacing with skeleton
  const isSoftening = loading && hasRfqData;
  // Header count shimmers until the first fetch resolves (noun stays visible)
  const isInitialLoading = (isInitialising || loading) && !hasFetched;
  // Whether the user has narrowed the list via search/filters (drives search-aware empty state)
  const hasUserInteracted =
    searchTerm.trim() !== '' ||
    statusFilter !== 'all' ||
    postedTimePreset !== 'all' ||
    minAmount !== '' ||
    maxAmount !== '';

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPostedTimePreset('all');
    setPostedTimeRange({ startDate: null, endDate: null });
    setMinAmount('');
    setMaxAmount('');
  };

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

  // Combined check for all validations
  const validateBeforeSubmit = () => {
    // First check onboarding
    if (!checkOnboardingStatus()) return false;
    // Then check KYC
    if (!checkKycStatus()) return false;
    // Bank-account readiness is handled by fetchPaymentDetails in
    // handleSubmitQuotation (direct/PayX conditional flow), so no static
    // "Add Bank Account" gate here.
    return true;
  };

  // Check KYB status — show the updated KYB Verification modal (AddressModal)
  const checkKycStatus = () => {
    const rawKycFlag = getKycStatus(SellerDetail?.kyc ?? null);
    const isKycDone = !rawKycFlag;
    if (!isKycDone) {
      setShowKybModal(true);
      return false;
    }
    return true;
  };

  const handleSubmitQuotation = async (rfqId: string, type: 'open' | 'invited') => {
    if (!rfqId || submittingRfqId) {
      return;
    }
    const isAllowed: boolean = validateBeforeSubmit();
    if (!isAllowed) {
      return;
    }
    // Pre-payment readiness check before entering the quotation flow.
    // Sender-only: empty input, backend derives the sender from the token.
    // Navigate when the sender has either a manual bank account or a linked
    // PayX account; only when neither is available do we prompt them to link
    // PayX (prioritising the PayX message).
    setSubmittingRfqId(rfqId);
    try {
      const { data } = await fetchPaymentDetails({ variables: { input: {} } });
      const paymentDetails = data?.fetchPaymentDetails;
      const directMessage = paymentDetails?.direct?.message ?? '';
      const payxMessage = paymentDetails?.payx?.message ?? '';

      // The sender can proceed if they have EITHER a manual bank account
      // OR a linked PayX account whose sender side is the primary account.
      // Navigate as soon as one path is available.
      if (
        paymentDetails?.direct?.isSenderManual === true ||
        (paymentDetails?.payx?.isSenderPayxLinked === true &&
          paymentDetails?.payx?.isSenderPrimaryAccount === true)
      ) {
        const path =
          type === 'invited'
            ? `/app/invited-rfq-submit-quote/${rfqId}`
            : `/app/open-rfq-quote-form/${rfqId}`;
        router.push(path);
        return;
      }

      // PayX is not linked at all: prompt the user to link a PayX account.
      if (paymentDetails?.payx?.isSenderPayxLinked === false) {
        setPayxLinkMessage(payxMessage || directMessage);
        setPayxPending({ rfqId, type });
        setShowPayxLinkAlert(true);
        return;
      }

      // No primary account on the sender's PayX: they have to add a bank
      // account in the PayX app, so show the how-to modal.
      if (paymentDetails?.payx?.isSenderPrimaryAccount !== true) {
        setShowBankAccountRequired(true);
        return;
      }

      // Any other blocker: surface the message (PayX first, then direct bank).
      toast.error(payxMessage || directMessage);
    } catch (err) {
      console.error('[fetchPaymentDetails] seller error', err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSubmittingRfqId(null);
    }
  };

  // "Yes" on the PayX link prompt -> open the PayX login modal.
  const handleConfirmPayxLink = () => {
    setShowPayxLinkAlert(false);
    setShowPayxLoginModal(true);
  };

  // "No" on the PayX link prompt -> dismiss and drop the pending RFQ.
  const handleCancelPayxLink = () => {
    setShowPayxLinkAlert(false);
    setPayxPending(null);
  };

  // Once the PayX account is linked, close the modal and resume the quote flow.
  const handleSuccessLinkPayx = () => {
    setShowPayxLoginModal(false);
    const pending = payxPending;
    setPayxPending(null);
    if (pending) {
      handleSubmitQuotation(pending.rfqId, pending.type);
    }
  };

  const locationModalCurrent = locationLabel
    ? {
        label: locationLabel,
        countryCode: locationFilter?.countryCode || sellerLocation?.countryCode || '',
        countryName: locationFilter?.countryName || (sellerLocation as LocationState & { countryName?: string } | null)?.countryName || '',
        state: locationFilter?.state || sellerLocation?.state || '',
        lat: locationFilter?.lat,
        lon: locationFilter?.lon,
      }
    : sellerLocation;

  const apiRecentLocations: LocationState[] = useMemo(() => {
    const raw = SellerDetail?.recentLocations;
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((l: any) => l?.country || l?.state)
      .map((l: any) => ({
        label: [l.city, l.state, l.country].filter(Boolean).join(', '),
        countryCode: l.country || '',
        countryName: l.country || '',
        state: l.state || '',
        city: l.city || '',
      }));
  }, [SellerDetail]);

  return (
    <motion.section
      className={styles.container}
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.inner}>
        {/* 1. Page Title — first in reveal hierarchy */}
        <motion.header className={styles.header} variants={pageChildVariants}>
          <div>
            <h3 className={styles.pageTitle} translate="no">
              {isInitialLoading ? (
                <>
                  <SkeletonBone
                    width={28}
                    height={22}
                    radius={6}
                    style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 8 }}
                  />
                  New Request for Quotation
                </>
              ) : (
                formatCountLabel(totalItems)
              )}
            </h3>
          </div>
        </motion.header>

        {/* 2. Filter toolbar — second in reveal hierarchy */}
        <motion.div variants={pageChildVariants}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {sellerData && !sellerLocation && !locationLabel && (
              <div style={{ alignItems: 'center', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', padding: '10px 16px' }}>
                <div style={{ alignItems: 'center', display: 'flex', gap: '10px', fontSize: '14px' }}>
                  <i className="fa fa-exclamation-circle" style={{ color: '#d97706', fontSize: '18px' }} />
                  <span>
                    <span style={{ color: '#92400e', fontWeight: 700 }}>Your location is not set.</span>
                    <span style={{ color: '#92400e', fontWeight: 400 }}> Set your location to see RFQs near you and get better matches.</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLocationModal(true)}
                  style={{ background: '#d97706', border: 0, borderRadius: '8px', color: '#ffffff', cursor: 'pointer', fontSize: '13px', fontWeight: 600, padding: '6px 14px', whiteSpace: 'nowrap' }}
                >
                  Set Location
                </button>
              </div>
            )}

            {(sellerLocation || locationLabel) && (
              <div style={{ alignItems: 'center', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', padding: '10px 16px' }}>
                <div style={{ alignItems: 'center', display: 'flex', gap: '8px', fontSize: '14px' }}>
                  <i className="fa fa-map-marker" style={{ color: '#1fc16b', fontSize: '16px' }} />
                  <span style={{ color: '#667085' }}>Showing results near:</span>
                  <span style={{ color: '#101828', fontWeight: 700 }}>
                    {locationLabel || sellerLocation?.label}
                  </span>
                </div>
                <div style={{ alignItems: 'center', display: 'flex', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setShowLocationModal(true)}
                    style={{ background: 'transparent', border: 0, color: '#1570EF', cursor: 'pointer', fontSize: '13px', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    Change Location
                  </button>
                  <button
                    type="button"
                    onClick={handleResetLocation}
                    disabled={isResettingLocation}
                    style={{
                      background: isResettingLocation ? '#d97706aa' : '#d97706',
                      border: 0,
                      borderRadius: '8px',
                      color: '#ffffff',
                      cursor: isResettingLocation ? 'default' : 'pointer',
                      fontSize: '13px',
                      fontWeight: 600,
                      padding: '6px 14px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isResettingLocation ? 'Resetting...' : 'Reset'}
                  </button>
                </div>
              </div>
            )}

            <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between' }}>
              <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ color: '#667085', fontSize: '13px', fontWeight: 600 }}>Quick Filters:</span>
                {[
                  { type: 'NEAR_ME' as LocationFilterType, label: 'Near Me' },
                  { type: 'SAME_STATE' as LocationFilterType, label: 'Same State' },
                  { type: 'SAME_COUNTRY' as LocationFilterType, label: 'Same Country' },
                  { type: 'INTERNATIONAL' as LocationFilterType, label: 'International' },
                ].map((filter) => {
                  const isActive = activeQuickFilter === filter.type;

                  return (
                    <button
                      type="button"
                      key={filter.type}
                      onClick={() => handleQuickFilter(filter.type)}
                      style={{
                        background: isActive ? '#1fc16b' : '#ffffff',
                        border: `1px solid ${isActive ? '#1fc16b' : '#d0d5dd'}`,
                        borderRadius: '999px',
                        color: isActive ? '#ffffff' : '#344054',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: 600,
                        padding: '8px 14px',
                      }}
                    >
                      {filter.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setAiRecommended(!aiRecommended);
                    setActiveQuickFilter(null);
                    setCurrentPage(0);
                    setRecommendedRfqPage(0);
                    setOtherRfqPage(0);
                  }}
                  style={{
                    background: aiRecommended ? '#4f46e5' : '#ffffff',
                    border: `1px solid ${aiRecommended ? '#4f46e5' : '#d0d5dd'}`,
                    borderRadius: '999px',
                    color: aiRecommended ? '#ffffff' : '#344054',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '8px 14px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  ✦ AI Recommended
                </button>
              </div>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => {
                    if (!showCountryDropdown) {
                      setPendingCountries(selectedCountries);
                      setCountrySearch('');
                    }
                    setShowCountryDropdown((prev) => !prev);
                  }}
                  style={{ alignItems: 'center', background: '#ffffff', border: `1px solid ${selectedCountries.length > 0 ? '#1fc16b' : '#d7d7d7'}`, borderRadius: '10px', color: selectedCountries.length > 0 ? '#101828' : '#667085', cursor: 'pointer', display: 'flex', fontSize: '14px', gap: '6px', padding: '8px 14px' }}
                >
                  {/* <i className="fa fa-flag" style={{ color: selectedCountries.length > 0 ? '#1fc16b' : '#667085', fontSize: '13px' }} /> */}
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    {selectedCountries.length === 0
                      ? 'Country'
                      : selectedCountries.length === 1
                        ? countryOptions.find((c) => c.code === selectedCountries[0])?.name || selectedCountries[0]
                        : `${selectedCountries.length} Countries`}
                  </span>
                  <i className={`fa fa-chevron-${showCountryDropdown ? 'up' : 'down'}`} style={{ color: '#667085', fontSize: '12px' }} />
                </button>
                {showCountryDropdown && (
                  <>
                    <div onClick={() => setShowCountryDropdown(false)} style={{ bottom: 0, left: 0, position: 'fixed', right: 0, top: 0, zIndex: 99 }} />
                    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 4px 16px rgba(0,0,0,0.12)', display: 'flex', flexDirection: 'column', minWidth: '260px', position: 'absolute', right: 0, top: 'calc(100% + 6px)', zIndex: 100 }}>
                      <div style={{ borderBottom: '1px solid #f1f5f9', padding: '8px 12px' }}>
                        <div style={{ alignItems: 'center', background: '#f9fafb', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', gap: '6px', padding: '6px 10px' }}>
                          <i className="fa fa-search" style={{ color: '#9ca3af', fontSize: '12px' }} />
                          <input
                            type="text"
                            placeholder="Search country..."
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            style={{ background: 'transparent', border: 0, color: '#101828', flex: 1, fontSize: '13px', outline: 'none', padding: 0 }}
                          />
                        </div>
                      </div>
                      <div style={{ maxHeight: '220px', overflowY: 'auto' }}>
                        {countryOptions
                          .filter((c) => c.name.toLowerCase().includes(countrySearch.toLowerCase()))
                          .map((country) => {
                            const isChecked = pendingCountries.includes(country.code);
                            const flagEmoji = country.code.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
                            return (
                              <label
                                key={country.code}
                                style={{ alignItems: 'center', background: isChecked ? '#f0fdf4' : 'transparent', cursor: 'pointer', display: 'flex', gap: '8px', padding: '8px 12px' }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleCountryToggle(country.code)}
                                  style={{ accentColor: '#1fc16b', cursor: 'pointer', flexShrink: 0, height: '16px', width: '16px' }}
                                />
                                <span style={{ flexShrink: 0, fontSize: '16px', lineHeight: '1' }}>{flagEmoji}</span>
                                <span style={{ color: '#101828', flex: 1, fontSize: '13px' }}>{country.name}</span>
                              </label>
                            );
                          })}
                      </div>
                      <div style={{ borderTop: '1px solid #f1f5f9', display: 'flex', gap: '8px', padding: '10px 12px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingCountries([]);
                            setSelectedCountries([]);
                            applyLocationFilter(null, '', null);
                            setShowCountryDropdown(false);
                            setSellerServiceLocation({
                              variables: {
                                sellerId: currentSeller,
                                input: { city: null, state: null, country: null, source: null },
                              },
                            }).catch(() => {});
                          }}
                          style={{ background: '#ffffff', border: '1px solid #d7d7d7', borderRadius: '8px', color: '#374151', cursor: 'pointer', flex: 1, fontSize: '13px', fontWeight: 500, padding: '7px 0' }}
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCountries(pendingCountries);
                            if (pendingCountries.length > 0) {
                              setActiveQuickFilter(null);
                              setLocationFilter({ type: 'COUNTRY' });
                              setCurrentPage(0);
                            } else {
                              applyLocationFilter(null, '', null);
                            }
                            setShowCountryDropdown(false);
                          }}
                          style={{ background: '#1fc16b', border: '1px solid #1fc16b', borderRadius: '8px', color: '#ffffff', cursor: 'pointer', flex: 1, fontSize: '13px', fontWeight: 600, padding: '7px 0' }}
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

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

        </motion.div>

        {/* 3. Primary data — card grid with filter recomposition */}
        <motion.div variants={pageChildVariants}>
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {(isInitialising || loading) && !hasFetched ? (
              /* Skeleton hydration: blur-to-clear reveal — only on true first load */
              <motion.div
                key="seller-rfq-skeleton"
                variants={contentRevealVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
              >
                <RfqCardSkeletonList count={6} />
              </motion.div>
            ) : aiRecommended ? (
              <motion.div
                key="seller-rfq-ai"
                variants={contentRevealVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
              >
                {/* AI Recommended RFQs section */}
                <div>
                  <div className={styles.sectionLabel}>
                    <span>✦ AI RECOMMENDED RFQS</span>
                    {recommendedRfqs.length > 0 && (
                      <span className={styles.sectionCount}>{recommendedRfqs.length}</span>
                    )}
                  </div>
                  {recommendedRfqs.length > 0 ? (
                    <>
                      <div className={`${styles.rfqGrid} cursor-pointer`}>
                        {pagedRecommendedRfqs.map((rfq) => (
                          <RfqCard
                            key={rfq.id}
                            rfq={rfq}
                            onSubmitQuotation={handleSubmitQuotation}
                            isSubmittingQuotation={submittingRfqId === rfq.id}
                            showMoreOptions={false}
                          />
                        ))}
                      </div>
                      {recommendedRfqs.length > pageSize && (
                        <CustomPaginationSeller
                          totalItems={recommendedRfqs.length}
                          currentPage={recommendedRfqPage}
                          pageSize={pageSize}
                          onPageChange={setRecommendedRfqPage}
                        />
                      )}
                    </>
                  ) : (
                    <div className={styles.noRecommendedBanner}>
                      <span>No recommended RFQs found based on your profile. Showing all available RFQs below.</span>
                    </div>
                  )}
                </div>

                {/* Other Available RFQs section */}
                {otherRfqs.length > 0 && (
                  <div>
                    <div className={styles.sectionLabel}>
                      <span>OTHER AVAILABLE RFQS</span>
                      <span className={styles.sectionCount}>{otherRfqs.length}</span>
                    </div>
                    <div className={`${styles.rfqGrid} cursor-pointer`}>
                      {pagedOtherRfqs.map((rfq) => (
                        <RfqCard
                          key={rfq.id}
                          rfq={rfq}
                          onSubmitQuotation={handleSubmitQuotation}
                            isSubmittingQuotation={submittingRfqId === rfq.id}
                          showMoreOptions={false}
                        />
                      ))}
                    </div>
                    {otherRfqs.length > pageSize && (
                      <CustomPaginationSeller
                        totalItems={otherRfqs.length}
                        currentPage={otherRfqPage}
                        pageSize={pageSize}
                        onPageChange={setOtherRfqPage}
                      />
                    )}
                  </div>
                )}

                {recommendedRfqs.length === 0 && otherRfqs.length === 0 && (
                  selectedCountries.length > 0 ? (
                    <div style={{ textAlign: 'center', padding: '32px 16px 16px' }}>
                      <i className="fa fa-globe" style={{ color: '#d1d5db', display: 'block', fontSize: '36px', marginBottom: '12px' }} />
                      <h3 style={{ color: '#101828', fontWeight: 700, marginBottom: '8px' }}>
                        No RFQs for the selected {selectedCountries.length === 1 ? 'country' : 'countries'}
                      </h3>
                      <p style={{ color: '#667085', fontSize: '14px', margin: 0 }}>
                        No RFQs match your selected {selectedCountries.length === 1 ? 'country' : 'countries'}, but we have{' '}
                        <span style={{ color: '#1570EF', fontWeight: 600 }}>{otherAvailableTotal} other RFQs</span> present.
                      </p>
                    </div>
                  ) : (
                    <EmptyState
                      message="No active RFQ"
                      description={EMPTY_STATE_MESSAGES.newRfq.description}
                    />
                  )
                )}
              </motion.div>
            ) : rfqs?.length > 0 ? (
              /* Filter recomposition: removed cards exit, survivors reposition, new ones enter */
              <motion.div key="seller-rfq-list">
                <div className={`${styles.rfqGrid} cursor-pointer`}>
                  {rfqs.map((rfq, index) => (
                    <motion.div
                      key={rfq.id}
                      custom={index}
                      variants={cardExitVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      layout
                      layoutId={rfq.id}
                      style={{ willChange: 'transform, opacity' }}
                    >
                      <RfqCard
                        rfq={rfq}
                        onSubmitQuotation={handleSubmitQuotation}
                            isSubmittingQuotation={submittingRfqId === rfq.id}
                        showMoreOptions={false}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="seller-rfq-empty"
                variants={zeroResultsVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                {selectedCountries.length > 0 ? (
                  <>
                    <div style={{ textAlign: 'center', padding: '32px 16px 16px' }}>
                      <i className="fa fa-globe" style={{ color: '#d1d5db', display: 'block', fontSize: '36px', marginBottom: '12px' }} />
                      <h3 style={{ color: '#101828', fontWeight: 700, marginBottom: '8px' }}>
                        No RFQs for the selected {selectedCountries.length === 1 ? 'country' : 'countries'}
                      </h3>
                      <p style={{ color: '#667085', fontSize: '14px', margin: 0 }}>
                        No RFQs match your selected {selectedCountries.length === 1 ? 'country' : 'countries'}, but we have{' '}
                        <span style={{ color: '#1570EF', fontWeight: 600 }}>{otherAvailableTotal} other RFQs</span> present.
                      </p>
                    </div>
                    {otherAvailableRFQs.length > 0 && (
                      <div style={{ marginTop: '24px' }}>
                        <p style={{ color: '#667085', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '12px', textTransform: 'uppercase' }}>
                          Other Available RFQs
                        </p>
                        <div className={`${styles.rfqGrid} cursor-pointer`}>
                          {otherAvailableRFQs.map((rfq) => (
                            <RfqCard
                              key={rfq.id}
                              rfq={rfq}
                              onSubmitQuotation={handleSubmitQuotation}
                            isSubmittingQuotation={submittingRfqId === rfq.id}
                              showMoreOptions={false}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {emptyStateContext?.hasResultsInSelectedCountry === false && emptyStateContext?.selectedCountry ? (
                      <div className={styles.emptyResult}>
                        <div style={{ fontSize: 40, marginBottom: 8 }}>🔍</div>
                        <h2 className={styles.emptyResultTitle}>
                          No RFQs from {emptyStateContext.selectedCountry}
                        </h2>
                        <p className={styles.emptyResultDescription}>
                          Right now, we don&apos;t have any RFQs from {emptyStateContext.selectedCountry},{' '}
                          but we have {otherAvailableTotal > 0 ? otherAvailableTotal : 'other'} RFQ{otherAvailableTotal !== 1 ? 's' : ''} for you!
                        </p>
                      </div>
                    ) : (
                      <EmptyState
                        message={hasUserInteracted ? 'No matching RFQs' : 'No active RFQ'}
                        description={
                          hasUserInteracted
                            ? EMPTY_STATE_MESSAGES.noSearchResults.description
                            : EMPTY_STATE_MESSAGES.newRfq.description
                        }
                        cta={
                          hasUserInteracted ? (
                            <button
                              type="button"
                              className={styles.clearButton}
                              onClick={clearFilters}
                            >
                              Clear search
                            </button>
                          ) : undefined
                        }
                      />
                    )}
                    {otherAvailableRFQs.length > 0 && (
                      <div>
                        <div className={styles.sectionLabel}>
                          <span>OTHER AVAILABLE RFQS</span>
                          <span className={styles.sectionCount}>{otherAvailableTotal || otherAvailableRFQs.length}</span>
                        </div>
                        <div className={`${styles.rfqGrid} cursor-pointer`}>
                          {otherAvailableRFQs.map((rfq) => (
                            <RfqCard
                              key={rfq.id}
                              rfq={rfq}
                              onSubmitQuotation={handleSubmitQuotation}
                            isSubmittingQuotation={submittingRfqId === rfq.id}
                              showMoreOptions={false}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* 4. Supporting content — pagination settles last */}
        {!isSoftening && hasRfqData && !propRfqs && !aiRecommended && (
          <AnimatePresence>
            {totalItems > pageSize && (
              <motion.div
                key="seller-rfq-pagination"
                variants={paginationVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <CustomPaginationSeller
                  totalItems={totalItems}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={handlePageChange}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
        </motion.div>
        {showOnboardingAlert && (
          <AlertWarningModal
            variant={alertText.title === 'Add Bank Account' ? 'default' : 'kyc'}
            title={alertText.title}
            primaryCtaLabel={alertText.ctaLabel || 'Start'}
            handleAlert={() => {
              SetShowOnboardingAlert(false)
              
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
        {showKybModal && (
          <AddressModal onClose={() => setShowKybModal(false)} />
        )}
        {showPayxLinkAlert && (
          <AlertWarningModal
            variant="default"
            title="Link PayX Account"
            textLine1={payxLinkMessage || 'Your PayX account is not linked yet.'}
            textLine2="Would you like to link it now?"
            primaryCtaLabel="Yes"
            secondaryCtaLabel="No"
            handleAlert={handleConfirmPayxLink}
            handleClose={handleCancelPayxLink}
          />
        )}
        {/* PayX linked but no primary bank account set on the sender side */}
        <PayxBankAccountRequiredModal
          open={showBankAccountRequired}
          panelName="Seller"
          onClose={() => setShowBankAccountRequired(false)}
        />
        {showPayxLoginModal && (
          <PayXLoginModal
            handleClose={() => {
              setShowPayxLoginModal(false);
              setPayxPending(null);
            }}
            handleSuccessPayXLogin={() => setShowPayxLoginModal(false)}
            handleSuccessLinkPayx={handleSuccessLinkPayx}
          />
        )}
        <LocationSelectModal
          open={showLocationModal}
          currentLocation={locationModalCurrent}
          onApply={handleApplyLocation}
          onClose={() => setShowLocationModal(false)}
          apiRecentLocations={apiRecentLocations}
        />
      </div>
    </motion.section>
  );
};

export default ActiveRfq;
