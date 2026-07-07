// 'use client';
'use client';
import { useEffect, useMemo, useState } from 'react';
import { formatUnit } from '@wtx/helper';
import RFQCard from '../../../components/cards/rfq-card';
import { formatDate } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { fetchSellerRFQs } from 'apps/seller/utils/elasticsearch';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import { TRACK_RFQ_INVITED_TAB_VIEW } from 'apps/seller/constants';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import Cookies from 'js-cookie';
import { GET_ONBOARDING_PROGRESS } from 'apps/seller/graphql/queries/profile';
import { useQuery } from '@apollo/client';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';

const PAGE_SIZE = 5;

const InvitedRfq = ({ invitedSearchParam, invitedfilterr }: any) => {
  const [isLoading, setIsLoading] = useState(true);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const debouncedSearchTerm = useDebounce(invitedSearchParam, 1000); // 1s delay
  const currentDate = new Date();

  const [showOnboardingAlert, SetShowOnboardingAlert] =
    useState<boolean>(false);
  const [alertText, setAlertText] = useState<{
    title: string;
    line1: string;
    line2?: string;
    ctaLabel?: string;
  }>({
    title: 'Complete Onboarding',
    line1: 'Please complete your onboarding before sending a quote.',
    line2: 'Click Start to continue.',
    ctaLabel: 'Start',
  });

  const { data: onboardingProgressData } = useQuery(GET_ONBOARDING_PROGRESS, {
    fetchPolicy: 'network-only',
  });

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
  useEffect(() => {
    const id = Cookies.get('userId') || '';
    if (!id) return;
    setUserId(id);
    fetchInvitedRFQs(id, 1); // page 1 on mount
    trackMixpanelEvent(TRACK_RFQ_INVITED_TAB_VIEW);
  }, [debouncedSearchTerm, invitedfilterr]);

  const fetchInvitedRFQs = async (id: string, page: number) => {
    setIsLoading(true);
    const from = (page - 1) * PAGE_SIZE;

    const query = {
      query: {
        bool: {
          must: [
            { terms: { status: ['Raised', 'Ongoing_Discussion'] } },
            { term: { __typename: 'InvitedRFQ' } },
            {
              term: {
                sellerId: id,
              },
            },

            {
              range: {
                createdAt: {
                  gte: invitedfilterr?.postedOn?.startDate,
                  lte: invitedfilterr?.postedOn?.endDate,
                },
              },
            },
          ],
          ...(shouldClause?.length > 0
            ? { should: shouldClause, minimum_should_match: 1 }
            : {}),
          must_not: [{ terms: { quoteSenderIds: [id] } }],
        },
      },
      from,
      size: PAGE_SIZE,
      sort: [
        {
          createdAt: {
            order: invitedfilterr?.sortBy,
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
        image: `${item.productImage ?? ''}`,
        title_value: `${item.id}`,
        subtitle1: `${item.productName}`,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item.quantity} ${formatUnit(item.unit)}`,
        subtitle3: 'Amount:',
        subtitle3_value:
          ` $${(item?.productUnitPrice * item?.quantity).toFixed(2)}` || ' N/A',
        isSampleOrder: item?.isSampleOrder,
        isExpired: isExpired,
        items: [
          {
            key: 'RFQ Posted By: ',
            value: item?.buyerName
              ? `${item.buyerName.slice(0, 20)}${
                  item.buyerName.length > 50 ? '...' : ''
                }`
              : 'N/A',
          },
          {
            key: 'Send Quotation by: ',
            value: `${
              item?.expiryDate
                ? formatDate(item?.expiryDate, 'D-MMM-YY, HH:mm')
                : 'N/A'
            }`,
          },
        ],
        features: [
          {
            key: 'Expected Ready for pick up',
            value: item?.estimateTime ? `${item.estimateTime} days` : 'N/A',
          },
          {
            key: 'RFQ Posted On',
            value: item?.createdAt
              ? formatDate(item?.createdAt, 'D-MMM-YY, HH:mm')
              : 'N/A',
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

  const handlePageChange = (page: number) => {
    if (page !== currentPage && userId) {
      fetchInvitedRFQs(userId, page);
    }
  };

  // function to check onboarding status
  const handleCheckOnboarding = () => {
    if (
      // onboardingProgressData.getOnboardingProgress.step1Completed
      onboardingProgressData?.getOnboardingProgress?.step1Completed &&
      onboardingProgressData?.getOnboardingProgress?.step2Completed &&
      onboardingProgressData?.getOnboardingProgress?.step3Completed
    ) {
      return true;
    } else {
      setAlertText({
        title: 'Complete Onboarding',
        line1: 'Please complete your onboarding before sending a quote.',
        line2: 'Click Start to continue.',
        ctaLabel: 'Start',
      });
      return false;
    }
  };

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
                type="invited-rfq"
                key={item}
                index={index}
                onSendQuote={() => {
                  const isOnboarded: boolean = handleCheckOnboarding();
                  if (!isOnboarded) {
                    SetShowOnboardingAlert(true);
                  } else {
                    window.location.href = `/app/invited-rfq-submit-quote/${item?.id}`;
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
            SetShowOnboardingAlert(false);
            window.location.href = '/app/profile';
          }}
          handleClose={() => {
            SetShowOnboardingAlert(false);
          }}
          textLine1={alertText.line1}
          textLine2={alertText.line2}
        />
      )}
    </div>
  );
};

export default InvitedRfq;
