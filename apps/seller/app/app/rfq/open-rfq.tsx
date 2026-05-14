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

const PAGE_SIZE = 5;

const OpenRFQ = ({ openSearchParam, openfilter }: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false)
  const [recommendedMode, setRecommendedMode] = useState(false);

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
  }, [debouncedSearchTerm, openfilter]);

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

  return (
    <div>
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
