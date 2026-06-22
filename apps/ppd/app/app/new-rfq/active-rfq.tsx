'use client';

import { ChangeEvent, useMemo, useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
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
import {
  GET_COMBINED_RFQS,
  SET_PPD_SERVICE_LOCATION,
} from 'apps/ppd/graphql/queries/rfq';
import { GET_USER_DATA, FETCH_BANK_LIST } from 'apps/ppd/graphql/queries/index';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';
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
  const [locationFilter, setLocationFilter] =
    useState<LocationFilterInput | null>(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [activeQuickFilter, setActiveQuickFilter] =
    useState<LocationFilterType | null>(null);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);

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
  const { data, loading, error, startPolling, stopPolling } = useQuery(
    GET_COMBINED_RFQS,
    {
      variables: {
        input: queryInput,
      },
      skip: !queryInput,
      fetchPolicy: 'network-only',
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

  // Fetch user data to determine KYB verification status
  const { data: userData, refetch: refetchUserData } = useQuery(GET_USER_DATA, {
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
    const next = selectedCountries.includes(code)
      ? selectedCountries.filter((c) => c !== code)
      : [...selectedCountries, code];
    setSelectedCountries(next);
    if (next.length > 0) {
      setActiveQuickFilter(null);
      setLocationFilter({ type: 'COUNTRY' });
      setCurrentPage(0);
    } else {
      applyLocationFilter(null, '', null);
    }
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
        })
        .catch(() => {});
    }

    if (location.searchText?.trim()) {
      setSelectedCountries([]);
      applyLocationFilter(
        { type: 'MANUAL', searchText: location.searchText.trim() },
        location.label,
        null
      );
      setShowLocationModal(false);
      return;
    }
    const filterType: LocationFilterType = hasCoords
      ? 'NEAR_ME'
      : state
      ? 'SAME_STATE'
      : 'SAME_COUNTRY';
    setSelectedCountries([]);
    applyLocationFilter(
      {
        type: filterType,
        countryCode: location.countryCode,
        countryName: location.countryName,
        state,
        city,
        lat: location.lat,
        lon: location.lon,
        radiusKm: hasCoords ? 100 : undefined,
      },
      location.label,
      filterType
    );
    setShowLocationModal(false);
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
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <h3 className={styles.pageTitle}>{formatCountLabel(totalItems)}</h3>
          </div>
        </header>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {userData && !ppdLocation && !locationLabel && (
            <div
              style={{
                alignItems: 'center',
                background: '#fff7ed',
                border: '1px solid #fed7aa',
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
                  style={{ color: '#f97316', fontSize: '18px' }}
                />
                <span style={{ color: '#9a3412', fontWeight: 500 }}>
                  Your location is not set. Get your location to see RFQs near
                  you and get better matches.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(true)}
                style={{
                  background: '#f97316',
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
                {locationLabel || ppdLocation?.label || 'Set your location'}
              </span>
            </div>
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
          </div>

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
                onClick={() => setShowCountryDropdown((prev) => !prev)}
                style={{
                  alignItems: 'center',
                  background: '#ffffff',
                  border: `1px solid ${
                    selectedCountries.length > 0 ? '#1fc16b' : '#d7d7d7'
                  }`,
                  borderRadius: '10px',
                  color: selectedCountries.length > 0 ? '#101828' : '#667085',
                  cursor: 'pointer',
                  display: 'flex',
                  fontSize: '14px',
                  gap: '6px',
                  minWidth: '220px',
                  padding: '8px 12px',
                }}
              >
                <span style={{ flex: 1, textAlign: 'left' }}>
                  {selectedCountries.length === 0
                    ? 'Country filter'
                    : selectedCountries.length === 1
                    ? countryOptions.find(
                        (c) => c.code === selectedCountries[0]
                      )?.name || selectedCountries[0]
                    : `${selectedCountries.length} countries selected`}
                </span>
                <i
                  className={`fa fa-chevron-${
                    showCountryDropdown ? 'up' : 'down'
                  }`}
                  style={{ color: '#667085', fontSize: '12px' }}
                />
              </button>
              {showCountryDropdown && (
                <>
                  <div
                    onClick={() => setShowCountryDropdown(false)}
                    style={{
                      bottom: 0,
                      left: 0,
                      position: 'fixed',
                      right: 0,
                      top: 0,
                      zIndex: 99,
                    }}
                  />
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                      maxHeight: '240px',
                      minWidth: '240px',
                      overflowY: 'auto',
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      zIndex: 100,
                    }}
                  >
                    {selectedCountries.length > 0 && (
                      <div
                        style={{
                          borderBottom: '1px solid #f1f5f9',
                          padding: '6px 12px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCountries([]);
                            applyLocationFilter(null, '', null);
                          }}
                          style={{
                            background: 'transparent',
                            border: 0,
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 600,
                            padding: 0,
                          }}
                        >
                          Clear all
                        </button>
                      </div>
                    )}
                    {countryOptions.map((country) => {
                      const isChecked = selectedCountries.includes(
                        country.code
                      );
                      return (
                        <label
                          key={country.code}
                          style={{
                            alignItems: 'center',
                            background: isChecked ? '#f0fdf4' : 'transparent',
                            cursor: 'pointer',
                            display: 'flex',
                            gap: '8px',
                            padding: '8px 12px',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleCountryToggle(country.code)}
                            style={{
                              accentColor: '#1fc16b',
                              cursor: 'pointer',
                              height: '16px',
                              width: '16px',
                            }}
                          />
                          <span style={{ color: '#101828', fontSize: '13px' }}>
                            {country.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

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
          <>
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
              <div className={styles.emptyResult}>
                <h2 className={styles.emptyResultTitle}>No active RFQ</h2>
              </div>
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
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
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

      <LocationSelectModal
        open={showLocationModal}
        currentLocation={locationModalCurrent}
        onApply={handleApplyLocation}
        onClose={() => setShowLocationModal(false)}
        onReset={() => {
          setSelectedCountries([]);
          applyLocationFilter(null, '', null);
          setShowLocationModal(false);
        }}
        apiRecentLocations={apiRecentLocations}
      />
    </section>
  );
};

export default ActiveRfq;
