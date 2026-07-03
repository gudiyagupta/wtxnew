// 'use client';
'use client';
import { useEffect, useMemo, useState } from 'react';
import { formatUnit } from '@wtx/helper';
import RFQCard from '../../../components/cards/rfq-card';
import { formatDate } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { fetchSellerRFQs } from 'apps/seller/utils/elasticsearch';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import { useRouter } from 'next/navigation';
import { TRACK_RFQ_ONGOING_TAB_VIEW } from 'apps/seller/constants';
import { toast } from 'react-toastify';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import Cookies from 'js-cookie';
import ConfirmationModal from 'apps/seller/components/modal/confirmation-modal';
import CancelQuoteModal from 'apps/seller/components/modal/cancel-quote-modal';

const PAGE_SIZE = 5;

const OnGoingRfq = ({ OngoingsearchParam, Ongoingfilter }: any) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [QuoteId,setQuoteId]=useState('')
  const [currentPage, setCurrentPage] = useState(1);
  const [openconfirmation,setOpenConfirmation]=useState(false)
   const [openCancel,setOpenCancel]=useState(false)
  const [totalPages, setTotalPages] = useState(1);
  const debouncedSearchTerm = useDebounce(OngoingsearchParam, 1000); // 1s delay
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
    fetchOngoingRFQs(id, 1); // page 1 on mount
    trackMixpanelEvent(TRACK_RFQ_ONGOING_TAB_VIEW);
  }, [debouncedSearchTerm, Ongoingfilter]);

  const fetchOngoingRFQs = async (id: string, page: number) => {
    setIsLoading(true);
    const from = (page - 1) * PAGE_SIZE;

    const query = {
      query: {
        bool: {
          must: [
            {
              terms: {
                status: ['Raised', 'Ongoing_Discussion'],
              },
            },
            {
              terms: {
                quoteSenderIds: [id],
              },
            },
            {
              range: {
                createdAt: {
                  gte: Ongoingfilter?.postedOn?.startDate,
                  lte: Ongoingfilter?.postedOn?.endDate,
                },
              },
            },
          ],
          ...(shouldClause?.length > 0
            ? { should: shouldClause, minimum_should_match: 1 }
            : {}),
        },
      },
      from,
      size: PAGE_SIZE,
      sort: [
        {
          updatedAt: {
            order: Ongoingfilter?.sortBy,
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
      buyerId: item?.buyerId,
      buyerName: item?.buyerName,
      type: item?.__typename,
      buyerImage: item?.buyerData?.image,
      quoteId:item?.quoteId,

      id: `${item.id}`,
      title: 'RFQ ID:',
      image:
        item?.openRFQ && item?.attachments?.length !== 0
          ? item?.attachments?.[0]?.url
          : item?.productImage ||
            'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
      title_value: `${item?.id}`,
      btn_value: item?.openRFQ ? 'Open' : 'Invited',
      subtitle1: `${item?.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?.quantity} ${formatUnit(item?.unit)}`,
      subtitle3: 'Amount:',
      subtitle3_value:
        ` $${(item?.productUnitPrice * item?.quantity)?.toFixed(2)}` || ' N/A',
      isSampleOrder: item?.isSampleOrder,
      items: !item?.openRFQ
        ? [
            {
              key: 'RFQ Posted By: ',
              value: `${item?.buyerName ? item?.buyerName : 'N/A'}`,
            },
            {
              key: 'Send Quotation by: ',
              value: `${
                item?.expiryDate
                  ? formatDate(item?.expiryDate, 'D-MMM-YY, HH:mm')
                  : 'N/A'
              }`,
            },
          ]
        : [
            {
              key: 'RFQ Posted By: ',
              value: `${item?.buyerName ? item?.buyerName : 'N/A'}`,
            },
          ],
      features: !item?.openRFQ
        ? [
            {
              key: 'Expected Ready for pick up',
              value: item?.estimateTime ? `${item.estimateTime} days` : 'N/A',
            },
            {
              key: 'RFQ Posted On',
              value: item.createdAt
                ? formatDate(item.createdAt, 'D-MMM-YY, HH:mm')
                : 'N/A',
            },
          ]
        : [
            {
              key: 'RFQ Posted On',
              value: item?.createdAt
                ? formatDate(item.createdAt, 'D-MMM-YY, HH:mm')
                : 'N/A',
            },
          ],
    }));

  const handlePageChange = (page: number) => {
    if (page !== currentPage && userId) {
      fetchOngoingRFQs(userId, page);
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
                type="on-going-rfq"
                key={item?.id}
                index={index}
                // onCacelQuote={()=>{
                //   setOpenConfirmation(true)
                //   setQuoteId(item?.quoteId)
                // }}
                onSendQuote={
                  () =>
                    (window.location.href = `/app/onGoing-rfq-view-quote/${item.id}?type=${item?.type}`)
                  // GTI
                  // routerr.push(`/app/onGoing-rfq-view-quote/${item.id}`)
                }
                onSendMessage={() => {
                  if (item?.buyerId) {
                    localStorage.setItem(
                      'mDetails',
                      JSON.stringify({
                        buyerId: item?.buyerId,
                        name: item?.buyerName,
                        image: item?.buyerImage,
                      })
                    );
                    router.push('/app/message');
                  } else {
                    toast.error('Buyer ID not found');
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
        {openconfirmation && (
            <ConfirmationModal
              title="Cancel Quote"
              subtitle="Are you sure you want to cancel this quote? This action cannot be undone."
              btnName1="Yes, Cancel"
              btnName2="No, Keep Quote"
              onClose={() => setOpenConfirmation(false)}
              successHandler={() => {
                setOpenCancel(true)              
              }}
            />
          )}
          {
            openCancel &&
            <CancelQuoteModal
            quoteId={QuoteId}
          
           
            onClose={() => {setOpenCancel(false)
                setOpenConfirmation(false);
            }}
           
            />
          }
    </div>
  );
};

export default OnGoingRfq;
