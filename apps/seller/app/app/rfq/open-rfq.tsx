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
import { formatUnit } from '@wtx/helper';
import { WTX_LOGO } from 'apps/seller/assets';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import { GET_ONBOARDING_PROGRESS, GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { FETCH_PLAID_DETAILS } from 'apps/seller/graphql/queries/plaid';

const PAGE_SIZE = 5;

const OpenRFQ = ({ openSearchParam, openfilter }: any) => {
  const [isLoading, setIsLoading] = useState(true);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false)
  const [showKybModal, setShowKybModal] = useState<boolean>(false)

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
        subtitle2_value: `${item.quantity} ${formatUnit(item.unit)}`,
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
      setShowKybModal(true)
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


  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
        {isLoading ? (
          <div>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rfq-skeleton-card">
                <span className="rfq-skeleton rfq-skeleton-img" />
                <div className="rfq-skeleton-body">
                  <span className="rfq-skeleton rfq-skeleton-title" />
                  <span className="rfq-skeleton rfq-skeleton-line" />
                  <span className="rfq-skeleton rfq-skeleton-line-sm" />
                  <span className="rfq-skeleton rfq-skeleton-tag" />
                </div>
                <div className="rfq-skeleton-actions">
                  <span className="rfq-skeleton rfq-skeleton-btn" />
                </div>
              </div>
            ))}
          </div>
        ) : rfqList.length > 0 ? (
          <div className="rfq-list-loaded">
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
          </div>
        ) : (
          <div className="text-center py-3">
            <h3 className="m-0 text-muted py-4">
              <i className="fa fa-warning me-2" />
              No Result Found
            </h3>
          </div>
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
      {showKybModal && (
        <AddressModal onClose={() => setShowKybModal(false)} />
      )}
    </div>
  );
};

export default OpenRFQ;
