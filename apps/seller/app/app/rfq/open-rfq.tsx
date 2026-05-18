'use client';
// third-party
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
// custom
import RFQCard from '../../../components/cards/rfq-card';
import { formatDate, getKycStatus } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_RFQ_OPEN_TAB_VIEW } from 'apps/seller/constants';
import { fetchSellerRFQs } from 'apps/seller/utils/elasticsearch';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import { Spinner } from '@wtx/shared/ui';
import { WTX_LOGO } from 'apps/seller/assets';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import { GET_ONBOARDING_PROGRESS, GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';
import { GET_COMBINED_RFQS } from 'apps/seller/graphql/queries/rfq';
import LocationSelectModal, { LocationState } from 'apps/seller/components/LocationSelectModal';

const PAGE_SIZE = 5;
const LOCATION_FILTER_ENABLED = process.env.NEXT_PUBLIC_LOCATION_FILTER_ENABLED === 'true';

type LocationFilterType = 'NEAR_ME' | 'SAME_STATE' | 'SAME_COUNTRY' | 'INTERNATIONAL' | 'COUNTRY' | 'MANUAL';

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

const COUNTRY_OPTIONS = [
  { code: 'AF', name: 'Afghanistan' },
  { code: 'AL', name: 'Albania' },
  { code: 'DZ', name: 'Algeria' },
  { code: 'AR', name: 'Argentina' },
  { code: 'AU', name: 'Australia' },
  { code: 'BR', name: 'Brazil' },
  { code: 'CA', name: 'Canada' },
  { code: 'CN', name: 'China' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'IN', name: 'India' },
  { code: 'IT', name: 'Italy' },
  { code: 'JP', name: 'Japan' },
  { code: 'MX', name: 'Mexico' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SG', name: 'Singapore' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'US', name: 'United States' },
].sort((a, b) => a.name.localeCompare(b.name));

const buildCountryFilter = (countryCode?: string, countryName?: string) => {
  const should = [];

  if (countryCode) {
    should.push(
      { term: { 'address.country_code': countryCode } },
      { term: { 'address.countryCode': countryCode } }
    );
  }

  if (countryName) {
    should.push(
      { term: { 'address.country': countryName } },
      { match_phrase: { 'address.country': countryName } }
    );
  }

  if (!should.length) return null;

  return {
    bool: {
      should,
      minimum_should_match: 1,
    },
  };
};

const buildOpenSearchLocationFilters = (locationFilter: LocationFilterInput | null) => {
  if (!locationFilter || locationFilter.type === 'INTERNATIONAL') return [];

  if (locationFilter.type === 'MANUAL') {
    const query = locationFilter.searchText?.trim();

    if (!query) return [];

    return [
      {
        bool: {
          should: [
            { match_phrase: { 'address.city': query } },
            { match_phrase: { 'address.state': query } },
            { match_phrase: { 'address.country': query } },
            { match_phrase: { 'address.addressLine1': query } },
            { match_phrase: { 'address.addressLine2': query } },
            { term: { 'address.zipCode': query } },
            { term: { 'address.postalCode': query } },
            { match_phrase: { preferredLocation: query } },
          ],
          minimum_should_match: 1,
        },
      },
    ];
  }

  const filters = [];
  const countryFilter = buildCountryFilter(locationFilter.countryCode, locationFilter.countryName);

  if (countryFilter) {
    filters.push(countryFilter);
  }

  if (
    (locationFilter.type === 'SAME_STATE' || locationFilter.type === 'NEAR_ME')
    && locationFilter.state
  ) {
    filters.push({ term: { 'address.state': locationFilter.state } });
  }

  return filters;
};

const OpenRFQ = ({ openSearchParam, openfilter }: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false)
  const [recommendedMode, setRecommendedMode] = useState(false);
  const [locationFilter, setLocationFilter] = useState<LocationFilterInput | null>(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [activeQuickFilter, setActiveQuickFilter] = useState<LocationFilterType | null>(null);
  const [countryFilterValue, setCountryFilterValue] = useState('');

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

  // Recommended RFQs — seller backend scoring (only fires when toggle is ON)
  const {
    data: recommendedData,
    loading: recommendedLoading,
  } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: {
        sellerId: userId,
        recommended: true,
        status: ['Raised'],
        sort: 'NEW_TO_OLD',
        ...(LOCATION_FILTER_ENABLED && locationFilter ? { locationFilter } : {}),
      },
    },
    skip: !recommendedMode || !userId,
    fetchPolicy: 'network-only',
  });

  const currentDate = new Date();

  const debouncedSearchTerm = useDebounce(openSearchParam, 1000); // 1s delay
  const shouldClause = useMemo(() => {
    if (!debouncedSearchTerm) return [];

    return [
      {
        query_string: {
          query: `*${debouncedSearchTerm}*`,
          fields: ['productName', 'id'],
          default_operator: 'AND',
        },
      },
    ];
  }, [debouncedSearchTerm]);
  const now = new Date();
  const TodayDae = now.toISOString();
  const fetchOpenRFQs = async (id: string, page: number) => {
    setIsLoading(true);
    const from = (page - 1) * PAGE_SIZE;
    const query = {
      from,
      size: PAGE_SIZE,
      query: {
        bool: {
          must: [
            {
              terms: {
                status: ['Raised', 'Ongoing_Discussion'],
              },
            },
            {
              term: {
                __typename: 'OpenRFQ',
              },
            },
            ...(
              LOCATION_FILTER_ENABLED
                ? buildOpenSearchLocationFilters(locationFilter)
                : []
            ),

            // { range: { expiryDate: { gte: TodayDae } } },

            // {
            //   bool: {
            //     should: [
            //       {
            //         match_phrase: {
            //           productName: {
            //             value: `*${openSearchParam}*`,
            //             case_insensitive: true,
            //           },
            //         },
            //       },

            //       {
            //         match_phrase: {
            //           id: {
            //             value: `*${openSearchParam}*`,
            //             case_insensitive: true,
            //           },
            //         },
            //       },
            //     ],
            //     minimum_should_match: 1,
            //   },
            // },
            {
              range: {
                createdAt: {
                  gte: openfilter?.postedOn?.startDate,
                  lte: openfilter?.postedOn?.endDate,
                },
              },
            },
          ],
          ...(shouldClause?.length > 0
            ? { should: shouldClause, minimum_should_match: 1 }
            : {}),
          must_not: [
            {
              terms: {
                quoteSenderIds: [id],
              },
            },
            {
              terms: {
                cancelledQuoteSenderIds: [
                  id, //login userId
                ],
              },
            },
          ],
        },
      },
      sort: [
        {
          createdAt: {
            order: openfilter?.sortBy,
          },
        },
      ],
    };
    try {
      const data = await fetchSellerRFQs({
        queryBody: query,
        quoteSenderId: id,
      });
      const hits = data?.hits?.hits || [];
      const total = data?.hits?.total?.value || 0;

      const formatted = formatRFQList(hits.map((hit: any) => hit._source));
      setRfqList(formatted);
      setTotalPages(Math.ceil(total / PAGE_SIZE));
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching RFQs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatRFQList = (list: any[]) =>
    list.map((item: any) => {
      const isExpired = item?.expiryDate !== null && currentDate > new Date(item?.expiryDate);
      
      return {
        id: `${item.id}`,
        title: 'RFQ ID:',
        image: item?.attachments?.[0]?.type === 'image' ? item?.attachments?.[0]?.url : WTX_LOGO,
        title_value: `${item.id}`,
        subtitle1: `${item.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item.quantity} ${item.unit}`,
        isExpired: isExpired,
        items: [
          {
            key: 'RFQ Posted By: ',
            value: item.buyerData?.name || item.buyerName || 'N/A',
          },
        ],
        features: [
          {
            key: 'Current Bids',
            value: item?.currentBids?.toString() || '0',
          },
          {
            key: 'RFQ Posted On',
            value: formatDate(item.createdAt, 'D-MMM-YY, HH:mm'),
          },
        ],
        labels: [
          {
            name: isExpired ? 'Expired' : 'Active',
            type: isExpired ? 'error' : 'success',
          },
        ],
      };
    });
  useEffect(() => {
    const id = Cookies.get('userId') || '';
    if (!id) return;
    setUserId(id);
    fetchOpenRFQs(id, 1); // page 1 on mount
    trackMixpanelEvent(TRACK_RFQ_OPEN_TAB_VIEW);
  }, [debouncedSearchTerm, openfilter, locationFilter]);

  const handlePageChange = (page: number) => {
    if (page !== currentPage && userId) {
      fetchOpenRFQs(userId, page);
    }
  };

  // api - get user details
  const { data: sellerData } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: userId
    },
    skip: !userId,
    errorPolicy: 'all'
  })

  const SellerDetail = sellerData?.getSellerDetailsById?.data;

  const sellerLocation: LocationState | null = useMemo(() => {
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
    setCurrentPage(1);
  };

  const handleQuickFilter = (filterType: LocationFilterType) => {
    if (filterType === 'INTERNATIONAL') {
      setCountryFilterValue('');
      applyLocationFilter({ type: 'INTERNATIONAL' }, '', 'INTERNATIONAL');
      return;
    }

    if (filterType === 'SAME_COUNTRY') {
      if (!sellerLocation?.countryCode && !sellerLocation?.countryName) {
        setShowLocationModal(true);
        return;
      }

      setCountryFilterValue('');
      applyLocationFilter(
        {
          type: 'SAME_COUNTRY',
          countryCode: sellerLocation.countryCode,
          countryName: (sellerLocation as LocationState & { countryName?: string }).countryName,
        },
        sellerLocation.label,
        'SAME_COUNTRY'
      );
      return;
    }

    if (filterType === 'SAME_STATE') {
      if ((!sellerLocation?.countryCode && !sellerLocation?.countryName) || !sellerLocation?.state) {
        setShowLocationModal(true);
        return;
      }

      setCountryFilterValue('');
      applyLocationFilter(
        {
          type: 'SAME_STATE',
          countryCode: sellerLocation.countryCode,
          countryName: (sellerLocation as LocationState & { countryName?: string }).countryName,
          state: sellerLocation.state,
        },
        sellerLocation.label,
        'SAME_STATE'
      );
      return;
    }

    if (!sellerLocation?.countryCode && !sellerLocation?.countryName && !sellerLocation?.state) {
      setShowLocationModal(true);
      return;
    }

    setCountryFilterValue('');
    applyLocationFilter(
      {
        type: 'NEAR_ME',
        countryCode: sellerLocation.countryCode,
        countryName: sellerLocation.countryName,
        state: sellerLocation.state,
        lat: sellerLocation.lat,
        lon: sellerLocation.lon,
        radiusKm: 100,
      },
      sellerLocation.label,
      'NEAR_ME'
    );
  };

  const handleCountryFilterChange = (countryCode: string) => {
    setCountryFilterValue(countryCode);

    if (!countryCode) {
      applyLocationFilter(null);
      return;
    }

    const selectedCountry = COUNTRY_OPTIONS.find((country) => country.code === countryCode);
    applyLocationFilter(
      { type: 'COUNTRY', countryCode, countryName: selectedCountry?.name },
      selectedCountry?.name || countryCode,
      'COUNTRY'
    );
  };

  const handleApplyLocation = (location: LocationState) => {
    if (location.searchText?.trim()) {
      setCountryFilterValue('');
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

    const hasCoordinates = location.lat != null && location.lon != null;
    const type: LocationFilterType = hasCoordinates
      ? 'NEAR_ME'
      : location.state
        ? 'SAME_STATE'
        : 'SAME_COUNTRY';

    setCountryFilterValue('');
    applyLocationFilter(
      {
        type,
        countryCode: location.countryCode,
        countryName: location.countryName,
        state: location.state,
        city: location.city,
        postalCode: location.postalCode,
        lat: location.lat,
        lon: location.lon,
        radiusKm: hasCoordinates ? 100 : undefined,
      },
      location.label,
      type
    );
    setShowLocationModal(false);
  };

  // function to check onboarding status
  const handleCheckOnboarding = () => {
    const isOnboardingComplete = SellerDetail && SellerDetail?.onboardedStatus;
    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true)
      setAlertText({
        title: 'Complete Onboarding',
        line1: 'Please complete your onboarding before sending a quote.',
        line2: 'Click Start to continue.',
        ctaLabel: 'Start',
      })
      return false
    }
    const rawKycFlag = getKycStatus(SellerDetail?.kyc ?? null)
    const isKycDone = !rawKycFlag

    if (!isKycDone) {
      SetShowOnboardingAlert(true)
      setAlertText({
        title: 'KYC Verification',
        line1: 'Please complete your KYB before sending a quote.',
        line2: 'Click Start to continue.',
        ctaLabel: 'Start',
      })
      return false
    }
    const isBankAccountAdded = SellerDetail && SellerDetail?.isAccountAdded
    if (!isBankAccountAdded && !bankListData?.fetchPlaidDetail?.accounts) {
      SetShowOnboardingAlert(true)
      setAlertText({
        title: 'Add Bank Account',
        line1: 'Please add your bank account before sending a quote.',
        line2: 'Click Add to continue.',
        ctaLabel: 'Add',
      })
      return false
    }
    return true
  }


  // Format a getCombinedRFQs item into the shape RFQCard expects
  const formatRecommendedRFQ = (item: any, index: number) => ({
    id: `${item.id}`,
    title: 'RFQ ID:',
    image: item?.attachments?.[0]?.url || WTX_LOGO,
    title_value: `${item.id}`,
    subtitle1: `${item.productName || ''}`,
    subtitle2: 'Quantity Ordered: ',
    subtitle2_value: `${item.quantity || ''} ${item.unit || ''}`,
    isExpired: item?.expiryDate ? currentDate > new Date(item.expiryDate) : false,
    items: [{ key: 'RFQ Posted By: ', value: item.buyerName || 'N/A' }],
    features: [
      { key: 'Current Bids', value: item?.currentBids?.toString() || '0' },
      { key: 'RFQ Posted On', value: formatDate(item.createdAt, 'D-MMM-YY, HH:mm') },
    ],
    labels: [
      {
        name: item?.expiryDate && currentDate > new Date(item.expiryDate) ? 'Expired' : 'Active',
        type: item?.expiryDate && currentDate > new Date(item.expiryDate) ? 'error' : 'success',
      },
    ],
  });

  const recommendedRfqs: any[] = recommendedData?.getCombinedRFQs?.recommended_rfqs ?? [];
  const otherRfqs: any[] = recommendedData?.getCombinedRFQs?.other_rfqs ?? [];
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
  const showLocationBanner = LOCATION_FILTER_ENABLED
    && !!locationFilter
    && locationFilter.type !== 'INTERNATIONAL'
    && !!locationLabel;

  return (
    <div>
      {LOCATION_FILTER_ENABLED && (
        <div className="px-2 pb-3">
          {showLocationBanner && (
            <div
              className="d-flex align-items-center justify-content-between gap-3 mb-3 px-3 py-2"
              style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                borderRadius: '12px',
                color: '#166534',
              }}
            >
              <div className="d-flex align-items-center gap-2 small fw-semibold">
                <i className="fa fa-map-marker" />
                <span>Showing results near: {locationLabel}</span>
              </div>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 fw-semibold text-decoration-none"
                style={{ color: '#166534' }}
                onClick={() => setShowLocationModal(true)}
              >
                Change Location
              </button>
            </div>
          )}

          <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="small fw-semibold text-muted">Quick Filters:</span>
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
                    className={`btn btn-sm ${isActive ? 'text-white' : ''}`}
                    style={{
                      borderRadius: '999px',
                      border: `1px solid ${isActive ? '#20A464' : '#CBD5E1'}`,
                      background: isActive ? '#20A464' : '#ffffff',
                      color: isActive ? '#ffffff' : '#183B59',
                      fontWeight: 600,
                    }}
                    onClick={() => handleQuickFilter(filter.type)}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <select
              className="form-select form-select-sm"
              style={{ maxWidth: '240px', borderRadius: '10px' }}
              value={countryFilterValue}
              onChange={(event) => handleCountryFilterChange(event.target.value)}
              aria-label="Filter RFQs by country"
            >
              <option value="">Country filter</option>
              {COUNTRY_OPTIONS.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Recommended RFQs toggle */}
      <div className="d-flex align-items-center justify-content-end px-2 pb-2">
        <div className="form-check form-switch mb-0 d-flex align-items-center gap-2">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            id="recommendedToggle"
            checked={recommendedMode}
            onChange={(e) => setRecommendedMode(e.target.checked)}
            style={{ cursor: 'pointer', width: '2.5em', height: '1.3em' }}
          />
          <label
            className="form-check-label small fw-medium"
            htmlFor="recommendedToggle"
            style={{ color: '#183B59', cursor: 'pointer', whiteSpace: 'nowrap' }}
          >
            ★ Recommended RFQs
          </label>
        </div>
      </div>

      <div className="container rfq-container1 p-0 m-0">
        {/* ── RECOMMENDED MODE ── */}
        {recommendedMode && (
          <Spinner show={recommendedLoading}>
            {!recommendedLoading && recommendedRfqs.length === 0 && otherRfqs.length === 0 && (
              <div className="alert alert-info mx-2">
                Add products to your store to get personalised RFQ recommendations.
              </div>
            )}
            {!recommendedLoading && recommendedRfqs.length === 0 && otherRfqs.length > 0 && (
              <div className="alert alert-info mx-2">
                No recommended RFQs found. Showing latest RFQs.
              </div>
            )}
            {recommendedRfqs.length > 0 && (
              <>
                <div className="px-2 pb-1">
                  <span className="fw-semibold small" style={{ color: '#183B59' }}>
                    Recommended RFQs
                  </span>
                  <span className="badge bg-primary ms-2" style={{ fontSize: '0.7rem' }}>
                    {recommendedRfqs.length}
                  </span>
                </div>
                {recommendedRfqs.map((item: any, index: number) => (
                  <RFQCard
                    data={formatRecommendedRFQ(item, index)}
                    type="open-rfq"
                    key={item.id}
                    index={index}
                    onSendQuote={() => {
                      const isAllowed: boolean = handleCheckOnboarding();
                      if (isAllowed) {
                        window.location.href = `/app/open-rfq-quote-form/${item?.id}`;
                      }
                    }}
                  />
                ))}
              </>
            )}
            {otherRfqs.length > 0 && (
              <>
                <div className="px-2 pb-1 pt-2">
                  <span className="fw-semibold small" style={{ color: '#183B59' }}>
                    {recommendedRfqs.length > 0 ? 'Other RFQs' : 'All RFQs'}
                  </span>
                  <span className="badge bg-secondary ms-2" style={{ fontSize: '0.7rem' }}>
                    {otherRfqs.length}
                  </span>
                </div>
                {otherRfqs.map((item: any, index: number) => (
                  <RFQCard
                    data={formatRecommendedRFQ(item, index)}
                    type="open-rfq"
                    key={item.id}
                    index={index}
                    onSendQuote={() => {
                      const isAllowed: boolean = handleCheckOnboarding();
                      if (isAllowed) {
                        window.location.href = `/app/open-rfq-quote-form/${item?.id}`;
                      }
                    }}
                  />
                ))}
              </>
            )}
          </Spinner>
        )}

        {/* ── STANDARD MODE (existing ES query — unchanged) ── */}
        {!recommendedMode && (
          <Spinner show={isLoading}>
            {rfqList.length > 0 ? (
              <>
                {rfqList.map((item, index) => (
                  <RFQCard
                    data={item}
                    type="open-rfq"
                    key={item.id}
                    index={index}
                    onSendQuote={() => {
                      const isAllowed: boolean = handleCheckOnboarding();
                      if (isAllowed) {
                        window.location.href = `/app/open-rfq-quote-form/${item?.id}`;
                      }
                    }}
                  />
                ))}
                <CustomPaginatedItems
                  currentPage={currentPage}
                  totalPages={totalPages}
                  handlePageChange={handlePageChange}
                />
              </>
            ) : (
              <div className="text-center py-3">
                <h3 className="m-0 text-muted py-4">
                  <i className="fa fa-warning me-2" />
                  No Result Found
                </h3>
              </div>
            )}
          </Spinner>
        )}
      </div>
      {LOCATION_FILTER_ENABLED && (
        <LocationSelectModal
          open={showLocationModal}
          currentLocation={locationModalCurrent}
          onApply={handleApplyLocation}
          onClose={() => setShowLocationModal(false)}
        />
      )}
      {/* onboarding alert modal */}
      {showOnboardingAlert && (
        <AlertWarningModal
          variant="kyc"
          title={alertText.title}
          primaryCtaLabel={alertText.ctaLabel || 'Start'}
          handleAlert={() => {
            SetShowOnboardingAlert(false)
            window.location.href = '/app/profile'
          }}
          handleClose={() => {
            SetShowOnboardingAlert(false)
          }}
          textLine1={alertText.line1}
          textLine2={alertText.line2}
        />
      )}
    </div>
  );
};

export default OpenRFQ;
