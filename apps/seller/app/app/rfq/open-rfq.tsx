'use client';
// third-party
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
// custom
import RFQCard from '../../../components/cards/rfq-card';
import { formatDate } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_RFQ_OPEN_TAB_VIEW } from 'apps/seller/constants';
import { fetchSellerRFQs } from 'apps/seller/utils/elasticsearch';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import { Spinner } from '@wtx/shared/ui';
import { WTX_LOGO } from 'apps/seller/assets';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import { GET_ONBOARDING_PROGRESS } from 'apps/seller/graphql/queries/profile';

const PAGE_SIZE = 5;

const OpenRFQ = ({ openSearchParam, openfilter }: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false)

  const currentDate = new Date();

  const {
    data: onboardingProgressData,
  } = useQuery(GET_ONBOARDING_PROGRESS, {
    fetchPolicy: 'network-only',
  });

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

            { range: { expiryDate: { gte: TodayDae } } },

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
    list.map((item: any) => ({
      id: `${item.id}`,
      title: 'RFQ ID:',
      image: item?.attachments?.[0]?.url || WTX_LOGO,
      title_value: `${item.id}`,
      subtitle1: `${item.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item.quantity} ${item.unit}`,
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
      labels:[
          {
            name:
              item?.expiryDate !== null &&
              currentDate > new Date(item?.expiryDate)
                ? 'Expired'
                : 'Active',
            type:
              item?.expiryDate !== null &&
              currentDate > new Date(item?.expiryDate)
                ? 'error'
                : 'success',
          },
      ]
    }));
  useEffect(() => {
    const id = localStorage.getItem('userId') || '';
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

  // function to check onboarding status
  const handleCheckOnboarding = () => {
    if (
      onboardingProgressData?.getOnboardingProgress?.step1Completed &&
      onboardingProgressData?.getOnboardingProgress?.step2Completed &&
      onboardingProgressData?.getOnboardingProgress?.step3Completed
    ) {
      return true
    } else {
      return false
    }
  }

  return (
    <div>
      <div className="container rfq-container1 p-0 m-0">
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
                    const isOnboarded: boolean = handleCheckOnboarding()
                      if (!isOnboarded) {
                        SetShowOnboardingAlert(true)
                      } else {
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
      </div>
      {/* onboarding alert modal */}
      {showOnboardingAlert && (
        <AlertWarningModal
          handleAlert={() => {
            SetShowOnboardingAlert(false)
            window.location.href = '/app/profile'
          }}
          handleClose={() => {
            SetShowOnboardingAlert(false)
          }}
          textLine1='Please complete your onboarding before sending
quote.'
          textLine2='To complete onboarding, please click yes.'
        />
      )}
    </div>
  );
};

export default OpenRFQ;
