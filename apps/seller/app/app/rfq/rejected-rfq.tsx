'use client';
import { useState, useEffect, useMemo } from 'react';
// custom
import RFQCard from '../../../components/cards/rfq-card';
import { formatUnit } from '@wtx/helper';
import ViewDetailsModal from '../../../components/modal/view-detail-modal';
import { formatDate } from 'apps/seller/utils/functions';
import { trackMixpanelEvent } from 'apps/seller/utils';
import {
  TRACK_REJECTED_RFQ_QUOTE_DETAILS,
  TRACK_RFQ_REJECTED_TAB_VIEW,
} from 'apps/seller/constants';
// api
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import { fetchSellerRFQs } from 'apps/seller/utils/elasticsearch';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import Cookies from 'js-cookie';
import { WTX_LOGO } from 'apps/seller/assets';
const PAGE_SIZE = 5;
const RejectedRfq = (props: any) => {
  const { Rejectedfilter, cancelsearchParam } = props;
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const debouncedSearchTerm = useDebounce(cancelsearchParam, 1000); // 1s delay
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

  // api to get rejected RFQ list

  // map updated list
  useEffect(() => {
    const id = Cookies.get('userId') || '';
    if (!id) return;
    setUserId(id);
    fetchOngoingRFQs(id, 1); // page 1 on mount
    trackMixpanelEvent(TRACK_RFQ_REJECTED_TAB_VIEW);
  }, [debouncedSearchTerm, Rejectedfilter]);

  const fetchOngoingRFQs = async (id: string, page: number) => {
    setIsLoading(true);
    const from = (page - 1) * PAGE_SIZE;

    const query = {
      query: {
        bool: {
          must: [
            {
              terms: {
                cancelledQuoteSenderIds: [id],
              },
            },

            {
              range: {
                updatedAt: {
                  gte: Rejectedfilter?.postedOn?.startDate,
                  lte: Rejectedfilter?.postedOn?.endDate,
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
            order: Rejectedfilter?.sortBy,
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

      const formatted = formatRFQList(
        hits.map((hit: any) => hit._source),
        id
      );
      setRfqList(formatted);
      setTotalPages(Math.ceil(total / PAGE_SIZE));
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching RFQs:', error);
    } finally {
      setIsLoading(false);
    }
  };
  const formatRFQList = (list: any[], id: string) =>
    list.map((item: any) => ({
      id: `${item?.id}`,
      title: 'RFQ ID:',
image: item?.openRFQ
  ? (item?.attachments?.[0]?.type === 'image'
      ? item?.attachments?.[0]?.url
      : WTX_LOGO)
  : (item?.productImage ?? ''),
      title_value: `${item?.id}`,
      btn_value: item?.openRFQ ? 'Open' : 'Invited',
      subtitle1: `${item?.productName}`,
      subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?.quantity} ${formatUnit(item?.unit)}`,
      subtitle3: 'Amount:',
       subtitle4: 'Product Type ',
      subtitle4_value: item?.isFutureHarvest?'Future Lsiting':"Current Listing",
      resonData: item?.cancelUsersObject,
      subtitle3_value: item?.cancelUsersObject?.[id]?.overallPrice
        ? ` $${item?.cancelUsersObject?.[id]?.overallPrice?.toFixed(2)}`
        : ' N/A',
      isSampleOrder: item?.isSampleOrder,
      items: [
        {
          key: 'RFQ Posted By: ',
          value: `${
            item?.buyerData?.name
              ? item?.buyerData?.name
              : item?.buyerName
              ? item?.buyerName
              : 'N/A'
          }`,
        },
        !item?.openRFQ && {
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
          value: item?.cancelUsersObject?.[id]?.estimateTime
            ? `${item?.cancelUsersObject?.[id]?.estimateTime} days`
            : 'N/A',
        },
        {
          key: 'RFQ Posted On',
          value: item?.createdAt
            ? formatDate(item?.createdAt, 'D-MMM-YY, HH:mm')
            : 'N/A',
        },
        {
          key: 'RFQ Rejected On',
          value: `${
            item?.updatedAt
              ? formatDate(item?.updatedAt, 'D-MMM-YY, HH:mm')
              : 'N/A'
          }`,
        },
      ],
    }));

  // get updated list

  // handle popup details
  const handleDetail = (id: any) => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_REJECTED_RFQ_QUOTE_DETAILS);

    setOpen(true);
    const FilterReason: any = rfqList?.filter((item: any) => item?.id === id);
    setDetail(FilterReason);
  };

  // update array of list on change of filter or search

  useEffect(() => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_RFQ_REJECTED_TAB_VIEW);
  }, []);
  const handlePageChange = (page: number) => {
    if (page !== currentPage && userId) {
      fetchOngoingRFQs(userId, page);
    }
  };
  return (
    <>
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
            {rfqList?.map((item: any, index: number) => (
              <RFQCard
                data={item}
                type="rejected-rfq"
                key={item?.id}
                index={index}
                onSendQuote={() => handleDetail(item?.id)}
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

      {/* view details popup */}
      {open && (
        <ViewDetailsModal detail={detail} setOpen={setOpen} userId={userId} />
      )}
    </>
  );
};

export default RejectedRfq;
