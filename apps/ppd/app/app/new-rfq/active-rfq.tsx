'use client';

import { ChangeEvent, useMemo, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './active-rfq.module.css';
import {
  pageEnterVariants,
  pageChildVariants,
  listSoftenVariants,
  contentRevealVariants,
  cardExitVariants,
  zeroResultsVariants,
  paginationVariants,
} from 'apps/ppd/utils/motionVariants';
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
  SkeletonBone,
  EmptyState,
  EMPTY_STATE_MESSAGES,
  PayxBankAccountRequiredModal,
} from '@wtx/shared/ui';
import { RfqCardSkeletonList } from 'apps/ppd/components/skeletons/rfq-card-skeleton';
import { RfqItem, RfqStatus } from 'apps/ppd/components/new-rfq/types';
import {
  GET_COMBINED_RFQS,
  SET_PPD_SERVICE_LOCATION,
} from 'apps/ppd/graphql/queries/rfq';
import { GET_USER_DATA, FETCH_BANK_LIST } from 'apps/ppd/graphql/queries/index';
import { FETCH_PAYMENT_DETAILS } from 'apps/ppd/graphql/queries/new-rfq';
import {
  LOGIN_PAYX_USER,
  VERIFY_PAYX_TOKEN,
} from 'apps/ppd/graphql/queries/gdpr';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';
import PayXLoginModal from 'apps/ppd/components/modal/PayXLoginModal';
import InlineAlertBanner from 'apps/ppd/components/modal/InlineAlertBanner';
import BankDetailsModal from 'apps/ppd/components/modal/BankDetailModal';
import CustomPaginationPPD from 'apps/ppd/components/pagination/CustomPaginationPPD';
import { KycStatus } from 'apps/ppd/utils';
import moment from 'moment';
import LocationSelectModal, {
  LocationState,
} from 'apps/ppd/components/LocationSelectModal';
import { fetchCountriesStates } from 'apps/ppd/utils/address';

type SortKey = 'NEW_TO_OLD' | 'OLD_TO_NEW';
type HiddenAmountFilterKey = 'all';
type LocationFilterType =
  | 'NEAR_ME'
  | 'SAME_STATE'
  | 'SAME_COUNTRY'
  | 'INTERNATIONAL'
  | 'COUNTRY'
  | 'MANUAL';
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
      views: Number(item?.totalView) || Number(item?.currentBids) || 0,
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
  return `${count} New Request${count === 1 ? '' : 's'} for Quotation`;
};

const ActiveRfq = ({ rfqs: propRfqs }: ActiveRfqProps) => {
  const router = useRouter();
  const [hasFetched, setHasFetched] = useState(false);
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
  // Tracks which RFQ's Submit Quotation is currently in flight (loading state).
  const [submittingRfqId, setSubmittingRfqId] = useState<string | null>(null);
  // PayX not-linked prompt: confirm popup -> PayX login modal.
  const [showPayxLinkAlert, setShowPayxLinkAlert] = useState(false);
  const [showBankAccountRequired, setShowBankAccountRequired] = useState(false);
  const [showPayxLoginModal, setShowPayxLoginModal] = useState(false);
  const [payxLoading, setPayxLoading] = useState(false);
  // RFQ to resume once the PayX account is linked.
  const [payxPendingRfqId, setPayxPendingRfqId] = useState<string | null>(null);
  // PayX not-linked message from fetchPaymentDetails (shown in the prompt).
  const [payxLinkMessage, setPayxLinkMessage] = useState('');
  const [countriesList, setCountriesList] = useState<any[]>([]);
  // No location filter by default — only set once the user applies a location
  // (via Set/Change Location) or picks a quick filter. Reset restores this state.
  const [locationFilter, setLocationFilter] =
    useState<LocationFilterInput | null>(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [activeQuickFilter, setActiveQuickFilter] =
    useState<LocationFilterType | null>(null);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [countrySearch, setCountrySearch] = useState('');
  const [pendingCountries, setPendingCountries] = useState<string[]>([]);
  const [isResettingLocation, setIsResettingLocation] = useState(false);
  const [resetRefetchTick, setResetRefetchTick] = useState(0);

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

    if (selectedCountries.length > 0) {
      input.countries = selectedCountries.map(
        (code) => countryOptions.find((o) => o.code === code)?.name || code
      );
    } else if (
      locationFilter &&
      locationFilter.type !== 'MANUAL' &&
      locationFilter.type !== 'COUNTRY'
    ) {
      input.quickFilter = locationFilter.type;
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
    locationFilter,
    selectedCountries,
    countryOptions,
  ]);

  // Fetch RFQs from GraphQL
  const { data, loading, error, startPolling, stopPolling, refetch: refetchRfqs } = useQuery(
    GET_COMBINED_RFQS,
    {
      variables: {
        input: queryInput,
      },
      skip: !queryInput,
      fetchPolicy: 'network-only',
      onCompleted: () => {
        setHasFetched(true);
      },
    }
  );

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

  // Fetch user data to determine KYB verification status
  const { data: userData, refetch: refetchUserData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: currentPPD,
    },
    skip: !currentPPD,
  });

  // const isBankAccountAdded = !!userData?.getUser?.data?.isAccountAdded;

  // Pre-payment readiness check (sender-only: backend derives sender from token).
  // Wire-only for now: fetch + log, no gating of the quotation flow yet.
  const [fetchPaymentDetails] = useLazyQuery(FETCH_PAYMENT_DETAILS, {
    fetchPolicy: 'network-only',
  });

  // PayX sign-in + link (used by the "link PayX" prompt on the RFQ list).
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' },
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);

  // Pre-payment readiness check before entering the quotation flow.
  // Sender-only: empty input, backend derives the sender from the token.
  // Navigate only when both direct.message and payx.message are empty ("");
  // otherwise surface the non-empty message(s) via toast.
  const runPaymentCheckAndNavigate = async (rfqId: string) => {
    if (!rfqId || submittingRfqId) {
      return;
    }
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
        router.push(`/app/new-rfq-details/${rfqId}`);
        return;
      }

      // PayX is not linked at all: prompt the user to link a PayX account.
      if (paymentDetails?.payx?.isSenderPayxLinked === false) {
        setPayxLinkMessage(payxMessage || directMessage);
        setPayxPendingRfqId(rfqId);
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
      console.error('[fetchPaymentDetails] ppd error', err);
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
    setPayxPendingRfqId(null);
  };

  // Sign in to PayX and link the account, then resume the quote flow.
  const handleSuccessPayXLogin = async (values: any) => {
    const wtxUserId = currentPPD || Cookies.get('userId') || '';
    const wtxJwtToken = Cookies.get('accessToken') || '';
    if (!wtxUserId) {
      toast.error('Unable to link PayX account');
      return;
    }
    setPayxLoading(true);
    try {
      const { data: loginData } = await SignIn({
        variables: {
          input: {
            email: values?.email,
            password: values?.password,
            grantType: 'PASSWORD',
            platformType: 'wtx',
            wtxUserId,
            wtxJwtToken,
          },
        },
      });

      if (loginData?.signIn?.status === 'success') {
        const response = await verifyAndLinkPayxAccount({
          variables: {
            input: {
              email: values?.email,
              token: loginData?.signIn?.token,
              refreshAccessToken: loginData?.signIn?.refreshToken,
              tokenExpiredIn: loginData?.signIn?.tokenExpiredIn,
              refreshTokenExpiresIn: loginData?.signIn?.refreshTokenExpiresIn,
            },
          },
        });

        if (response?.data?.verifyAndLinkPayxAccount?.success) {
          toast.success(response?.data?.verifyAndLinkPayxAccount?.message);
          setShowPayxLoginModal(false);
          const pendingRfqId = payxPendingRfqId;
          setPayxPendingRfqId(null);
          await refetchUserData();
          if (pendingRfqId) {
            runPaymentCheckAndNavigate(pendingRfqId);
          }
        } else {
          toast.error(response?.data?.verifyAndLinkPayxAccount?.message);
        }
      } else {
        toast.error(loginData?.signIn?.message);
      }
    } catch (err: any) {
      console.error('[PayX link] ppd error', err);
      toast.error(err?.message || 'Error signing in to PayX');
    } finally {
      setPayxLoading(false);
    }
  };

  const handleSubmitQuotation = async (rfqId: string) => {
    if (!rfqId || submittingRfqId) {
      return;
    }
    // if (!isBankAccountAdded) {
    //   setPendingRfqId(rfqId);
    //   setShowBankAlert(true);
    //   return;
    // }
    await runPaymentCheckAndNavigate(rfqId);
  };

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
      .catch(() => {});
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchCountriesStates().then((countries: any) => {
      if (!isMounted) return;
      const options = Array.isArray(countries)
        ? countries
            .map((c: any) => ({
              code: String(c?.iso2 || '').trim(),
              name: String(c?.label || '').trim(),
            }))
            .filter((c: CountryOption) => c.code && c.name)
            .sort((a: CountryOption, b: CountryOption) =>
              a.name.localeCompare(b.name)
            )
        : [];
      setCountryOptions(options);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const verificationStatus = userData?.getUser?.data
    ? KycStatus(userData.getUser.data.kyc?.status || '')
    : undefined;

  const [setPpdServiceLocation] = useMutation(SET_PPD_SERVICE_LOCATION);

  const ppdLocation = useMemo((): LocationState | null => {
    // Prefer saved serviceLocation over registrationInformation
    const svc = userData?.getUser?.data?.serviceLocation;
    if (svc?.country || svc?.state) {
      const label = [svc.city, svc.state, svc.country]
        .filter(Boolean)
        .join(', ');
      return {
        label: label || svc.country || svc.state,
        countryCode: svc.country,
        countryName: svc.country,
        state: svc.state || '',
        city: svc.city,
      };
    }

    const reg = userData?.getUser?.data?.registrationInformation || {};
    const country = reg.country || '';
    const state = reg.state || '';
    const city = reg.city || '';
    const label = [city, state, country].filter(Boolean).join(', ');
    if (!country && !state) return null;
    return {
      label: label || country || state,
      countryCode: country,
      countryName: country,
      state,
      city,
    };
  }, [userData]);

  const applyLocationFilter = (
    filter: LocationFilterInput | null,
    label = '',
    quickFilter: LocationFilterType | null = null
  ) => {
    setLocationFilter(filter);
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

    const effectiveLabel = locationLabel || ppdLocation?.label || '';
    const effectiveCountry =
      locationFilter?.countryName ||
      ppdLocation?.countryName ||
      ppdLocation?.countryCode ||
      '';
    const effectiveState = locationFilter?.state || ppdLocation?.state || '';
    const effectiveCity = locationFilter?.city || ppdLocation?.city || '';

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
      applyLocationFilter(
        { type: 'SAME_COUNTRY', countryName: effectiveCountry },
        effectiveLabel,
        'SAME_COUNTRY'
      );
      return;
    }
    if (filterType === 'SAME_STATE') {
      if (!effectiveState) {
        setShowLocationModal(true);
        return;
      }
      applyLocationFilter(
        {
          type: 'SAME_STATE',
          countryName: effectiveCountry,
          state: effectiveState,
        },
        effectiveLabel,
        'SAME_STATE'
      );
      return;
    }
    // NEAR_ME
    if (!effectiveLabel) {
      setShowLocationModal(true);
      return;
    }
    applyLocationFilter(
      {
        type: 'NEAR_ME',
        countryName: effectiveCountry,
        state: effectiveState,
        city: effectiveCity,
        radiusKm: 100,
      },
      effectiveLabel,
      'NEAR_ME'
    );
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
    const hasCoords = location.lat != null && location.lon != null;

    if (city || state || country) {
      setPpdServiceLocation({
        variables: {
          input: {
            city,
            state,
            country,
            source: hasCoords ? 'AUTO_DETECT' : 'MANUAL',
          },
        },
      })
        .then(() => {
          refetchUserData();
          // queryInput's quickFilter only encodes the filter *type*
          // (NEAR_ME/SAME_STATE/SAME_COUNTRY), not the actual location — so
          // re-applying the same category with a different country/state
          // leaves the Apollo variables unchanged and it silently skips the
          // network call. Force it explicitly once the new location is saved.
          refetchRfqs();
        })
        .catch(() => {});
    }

    if (location.searchText?.trim()) {
      setSelectedCountries([]);
      setActiveQuickFilter(null);
      applyLocationFilter(
        { type: 'MANUAL', searchText: location.searchText.trim() },
        location.label,
        null
      );
      setShowLocationModal(false);
      return;
    }
    // Just save the location — don't auto-activate a quick filter (Near Me/
    // Same State/Same Country). Filtering only kicks in when the user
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
      await setPpdServiceLocation({
        variables: {
          input: { city: '', state: '', country: '', source: 'MANUAL' },
        },
      });
      setSelectedCountries([]);
      setLocationFilter(null);
      setLocationLabel('');
      setActiveQuickFilter(null);
      setCurrentPage(0);
      refetchUserData();
      setResetRefetchTick((tick) => tick + 1);
    } catch {
      setIsResettingLocation(false);
    }
  };

  const locationModalCurrent = locationLabel
    ? {
        label: locationLabel,
        countryCode:
          locationFilter?.countryCode || ppdLocation?.countryCode || '',
        countryName:
          locationFilter?.countryName || ppdLocation?.countryName || '',
        state: locationFilter?.state || ppdLocation?.state || '',
      }
    : ppdLocation;

  const apiRecentLocations: LocationState[] = useMemo(() => {
    const raw = userData?.getUser?.data?.recentLocations;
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
  }, [userData]);

  // Map GraphQL data to RfqItem format
  const graphqlRfqs = useMemo(() => {
    if (error) return [];
    const items = data?.getCombinedRFQs?.items;
    if (!Array.isArray(items)) return [];
    return mapGraphQLRfqsToRfqItems(items);
  }, [data, error]);

  const emptyStateContext = data?.getCombinedRFQs?.emptyStateContext;

  const otherAvailableRFQs = useMemo(() => {
    const items = data?.getCombinedRFQs?.otherAvailableRFQs;
    if (!Array.isArray(items)) return [];
    return mapGraphQLRfqsToRfqItems(items);
  }, [data]);

  const otherAvailableTotal: number =
    data?.getCombinedRFQs?.otherAvailableTotal || 0;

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
    locationFilter,
    selectedCountries,
  ]);

  const hasRfqData = rfqs.length > 0;
  const isCountryFilterEmpty = !loading && !error && rfqs.length === 0 && selectedCountries.length > 0;
  // Show no results if: not loading, no data, or there's an error (excludes country-filter empty)
  const noResults = !loading && (rfqs.length === 0 || error) && !isCountryFilterEmpty;
  const isSoftening = loading && rfqs.length > 0;
  const isInitialLoading = loading && !hasFetched;
  const isFiltered =
    searchTerm.trim().length > 0 ||
    postedTimePreset !== 'all' ||
    !!minAmount ||
    !!maxAmount;

  const clearFilters = () => {
    setSearchTerm('');
    setPostedTimePreset('all');
    setPostedTimeRange({ startDate: null, endDate: null });
    setMinAmount('');
    setMaxAmount('');
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortBy(event.target.value as SortKey);
  };

  const handlePostedTimeChange = (
    preset: PostedTimePreset,
    range?: PostedTimeRange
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
    <motion.section
      className={styles.container}
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.inner}>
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
                  New Requests for Quotation
                </>
              ) : (
                formatCountLabel(totalItems)
              )}
            </h3>
          </div>
        </motion.header>

        <motion.div
          variants={pageChildVariants}
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          {userData && !ppdLocation && !locationLabel && (
            <div
              style={{
                alignItems: 'center',
                background: '#fffbeb',
                border: '1px solid #fcd34d',
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 16px',
              }}
            >
              <div
                style={{
                  alignItems: 'center',
                  display: 'flex',
                  gap: '10px',
                  fontSize: '14px',
                }}
              >
                <i
                  className="fa fa-exclamation-circle"
                  style={{ color: '#d97706', fontSize: '18px' }}
                />
                <span>
                  <span style={{ color: '#92400e', fontWeight: 700 }}>Your location is not set.</span>
                  <span style={{ color: '#92400e', fontWeight: 400 }}> Set your location to see RFQs near you and get better matches.</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(true)}
                style={{
                  background: '#d97706',
                  border: 0,
                  borderRadius: '8px',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                  padding: '6px 14px',
                  whiteSpace: 'nowrap',
                }}
              >
                Set Location
              </button>
            </div>
          )}

          {(ppdLocation || locationLabel) && (
            <div
              style={{
                alignItems: 'center',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 16px',
              }}
            >
              <div
                style={{
                  alignItems: 'center',
                  display: 'flex',
                  gap: '8px',
                  fontSize: '14px',
                }}
              >
                <i
                  className="fa fa-map-marker"
                  style={{ color: '#1fc16b', fontSize: '16px' }}
                />
                <span style={{ color: '#667085' }}>Showing results near:</span>
                <span style={{ color: '#101828', fontWeight: 700 }}>
                  {locationLabel || ppdLocation?.label}
                </span>
              </div>
              <div style={{ alignItems: 'center', display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowLocationModal(true)}
                  style={{
                    background: 'transparent',
                    border: 0,
                    color: '#1570EF',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600,
                    textDecoration: 'underline',
                  }}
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

          <div
            style={{
              alignItems: 'center',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                alignItems: 'center',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <span
                style={{ color: '#667085', fontSize: '13px', fontWeight: 600 }}
              >
                Quick Filters:
              </span>
              {(
                [
                  { type: 'NEAR_ME', label: 'Near Me' },
                  { type: 'SAME_STATE', label: 'Same State' },
                  { type: 'SAME_COUNTRY', label: 'Same Country' },
                  { type: 'INTERNATIONAL', label: 'International' },
                ] as { type: LocationFilterType; label: string }[]
              ).map((filter) => {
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
                style={{
                  alignItems: 'center',
                  background: '#ffffff',
                  border: `1px solid ${selectedCountries.length > 0 ? '#1fc16b' : '#d7d7d7'}`,
                  borderRadius: '10px',
                  color: selectedCountries.length > 0 ? '#101828' : '#667085',
                  cursor: 'pointer',
                  display: 'flex',
                  fontSize: '14px',
                  gap: '6px',
                  padding: '8px 14px',
                }}
              >
                {/* <i className="fa fa-flag" style={{ color: selectedCountries.length > 0 ? '#1fc16b' : '#667085', fontSize: '13px' }} /> */}
                <span style={{ flex: 1, textAlign: 'left' }}>
                  {selectedCountries.length === 0
                    ? 'Country'
                    : selectedCountries.length === 1
                    ? countryOptions.find((c) => c.code === selectedCountries[0])?.name || selectedCountries[0]
                    : `${selectedCountries.length} Countries`}
                </span>
                <i
                  className={`fa fa-chevron-${showCountryDropdown ? 'up' : 'down'}`}
                  style={{ color: '#667085', fontSize: '12px' }}
                />
              </button>
              {showCountryDropdown && (
                <>
                  <div
                    onClick={() => setShowCountryDropdown(false)}
                    style={{ bottom: 0, left: 0, position: 'fixed', right: 0, top: 0, zIndex: 99 }}
                  />
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                      display: 'flex',
                      flexDirection: 'column',
                      minWidth: '260px',
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      zIndex: 100,
                    }}
                  >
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
                          setPpdServiceLocation({
                            variables: {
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
        </motion.div>

        <motion.div variants={pageChildVariants}>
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
        </motion.div>

        <motion.div variants={pageChildVariants}>
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
        <AnimatePresence mode="popLayout" initial={false}>
        {loading && !propRfqs && (
          <motion.div
            key="active-rfq-loading"
            variants={contentRevealVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
          >
            <RfqCardSkeletonList />
          </motion.div>
        )}

        {isCountryFilterEmpty && !propRfqs && (
          <motion.div
            key="active-rfq-country-empty"
            variants={zeroResultsVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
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
                <div className={styles.rfqGrid}>
                  {otherAvailableRFQs.map((rfq) => (
                    <RfqCard
                      key={rfq.id}
                      rfq={rfq}
                      verificationStatus={verificationStatus}
                      showMoreOptions={false}
                      onUnverified={() => setShowOnboardingAlert(true)}
                      onSubmitQuotation={handleSubmitQuotation}
                      isSubmittingQuotation={submittingRfqId === rfq.id}
                      onMenuClick={(rfqId, e) => {
                        e.stopPropagation();
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {!loading && noResults && !propRfqs && (
          <motion.div
            key="active-rfq-empty"
            variants={zeroResultsVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {emptyStateContext?.hasResultsInSelectedCountry === false &&
            emptyStateContext?.selectedCountry ? (
              <div className={styles.emptyResult}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🔍</div>
                <h2 className={styles.emptyResultTitle}>
                  No RFQs from {emptyStateContext.selectedCountry}
                </h2>
                <p className={styles.emptyResultDescription}>
                  Right now, we don&apos;t have any RFQs from{' '}
                  {emptyStateContext.selectedCountry}, but we have{' '}
                  {otherAvailableTotal > 0 ? otherAvailableTotal : 'other'} RFQ
                  {otherAvailableTotal !== 1 ? 's' : ''} for you!
                </p>
              </div>
            ) : (
              <EmptyState
                message={isFiltered ? 'No matching RFQs' : 'No active RFQ'}
                description={
                  isFiltered
                    ? EMPTY_STATE_MESSAGES.noSearchResults.description
                    : EMPTY_STATE_MESSAGES.newRfq.description
                }
                cta={
                  isFiltered ? (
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
                  <span className={styles.sectionCount}>
                    {otherAvailableTotal || otherAvailableRFQs.length}
                  </span>
                </div>
                <div className={styles.rfqGrid}>
                  {otherAvailableRFQs.map((rfq) => (
                    <RfqCard
                      key={rfq.id}
                      rfq={rfq}
                      verificationStatus={verificationStatus}
                      showMoreOptions={false}
                      onUnverified={() => setShowOnboardingAlert(true)}
                      onSubmitQuotation={handleSubmitQuotation}
                      isSubmittingQuotation={submittingRfqId === rfq.id}
                      onMenuClick={(rfqId, e) => {
                        e.stopPropagation();
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {showBankAlert && (
          <motion.div
            key="active-rfq-bank-alert"
            variants={pageChildVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
          >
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
          </motion.div>
        )}

        {!loading && hasRfqData && !noResults && (
          <motion.div key="active-rfq-list">
            <div className={styles.rfqGrid}>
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
                  key={rfq.id}
                  rfq={rfq}
                  verificationStatus={verificationStatus}
                  showMoreOptions={false}
                  onUnverified={() => setShowOnboardingAlert(true)}
                  onSubmitQuotation={handleSubmitQuotation}
                  isSubmittingQuotation={submittingRfqId === rfq.id}
                  onMenuClick={(rfqId, e) => {
                    e.stopPropagation();
                    // TODO: Implement menu dropdown functionality
                  }}
                />
                </motion.div>
              ))}
            </div>
            {!propRfqs && totalItems > pageSize && (
              <motion.div
                variants={paginationVariants}
                initial="hidden"
                animate="visible"
              >
              <CustomPaginationPPD
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={handlePageChange}
              />
              </motion.div>
            )}
          </motion.div>
        )}
        </AnimatePresence>
        </motion.div>
        </motion.div>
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
              runPaymentCheckAndNavigate(pendingRfqId);
            }
          }}
        />
      )}

      {showPayxLinkAlert && (
        <AlertWarningModal
          title="Link PayX Account"
          textLine1={payxLinkMessage || 'Your PayX account is not linked yet.'}
          textLine2="Would you like to link it now?"
          handleAlert={handleConfirmPayxLink}
          handleClose={handleCancelPayxLink}
        />
      )}

      {/* PayX linked but no primary bank account set on the sender side */}
      <PayxBankAccountRequiredModal
        open={showBankAccountRequired}
        panelName="PPD"
        onClose={() => setShowBankAccountRequired(false)}
      />

      {showPayxLoginModal && (
        <PayXLoginModal
          handleClose={() => {
            setShowPayxLoginModal(false);
            setPayxPendingRfqId(null);
          }}
          handleSuccess={handleSuccessPayXLogin}
          payxloading={payxLoading}
        />
      )}

      <LocationSelectModal
        open={showLocationModal}
        currentLocation={locationModalCurrent}
        onApply={handleApplyLocation}
        onClose={() => setShowLocationModal(false)}
        apiRecentLocations={apiRecentLocations}
      />
    </motion.section>
  );
};

export default ActiveRfq;
