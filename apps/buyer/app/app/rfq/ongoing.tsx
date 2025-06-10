'use client';
import { useEffect, useMemo } from 'react';
import { useState } from 'react';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import axios from 'axios';

import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import useRfq from './useRfq';
import RFQCard from '../../../components/cards/rfq-card-1';
import RFQFilterComponent from './RFQFilterComponent';
import {
  BUYER_RFQGOX_ONGOINGDETAIL,
  BUYER_RFQPPD_ONGOINGDETAIL,
  BUYER_RFQSELLER_ONGOINGDETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { ELASTIC_SEARCH_URL } from 'apps/buyer/constants/env';
import { CustomPagination } from 'apps/buyer/components';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';

const OngoingRFQ = (props: any) => {
  const { viewDetails, setViewDetails, OngoingsearchParam, TabType } = props;
  const { getCreatedFor, elasticConfig, buyerID, formatQuantity } = useRfq();

  const debouncedSearchTerm = useDebounce(OngoingsearchParam, 1000); // 1s delay

  const [OngoingListData, setOngoingListData] = useState([]);
  const [rfqListLoading, setRfqListLoading] = useState<boolean>(true);
  // pagination
  const pageSize = 5;
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalHits, setTotalHits] = useState<number>(0);

  // RFQ filter options
  const [OngoingRFQFilter, SetOngoingRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Ongoing_Discussion',
    createdFor: getCreatedFor(TabType),
  });

  // function to handle page change
  const handlePageChange = (selectedPage: any) => {
    setCurrentPage(selectedPage);
  };

  // function to map RFQ list data
  const handleRFQList = (rfQListData: any) => {
    const list = rfQListData?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        successText: item?.acceptedQuote?.quoteDetails?.quoteUpdated
          ? 'Quote Updated'
          : item?.acceptedQuote?.quoteDetails?.newQuote
          ? 'New Quote Received'
          : '',

        title_value: `${item?.id}`,
        subtitle1: item?.productName,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: formatQuantity(item?.quantity, item?.unit),
        items: item?.openRFQ
          ? [
              TabType !== 'TransX' && {
                key: 'Source Quantity: ',
                value: formatQuantity(item?.quantity, item?.unit),
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: moment(item?.createdAt)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
            ]
          : [
              {
                key: 'Quantity Ordered: ',
                value: formatQuantity(item?.quantity, item?.unit),
                index: 0,
              },
              {
                key: 'Amount: ',
                value: item?.isSampleOrder
                  ? formatDecimalPrice(item?.sampleTotalPrice)
                  : formatDecimalPrice(item?.productUnitPrice * item?.quantity),
                index: 0,
              },
              {
                key: 'Sent to: ',
                value: item?.sellerName,
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: moment(item?.createdAt)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
              {
                key: 'RFQ Expiry Date: ',
                value: moment(item?.expiryDate)
                  .local()
                  .format('D-MMM-YY, HH:mm')
                  .toString(),
                index: 1,
              },
            ],

        actions: [
          TabType === 'Seller' &&
            !item.openRFQ && {
              type: 'outlined',
              name: 'Message',
              handler: () => {
                if (item?.quote?.sellerId) {
                  localStorage.setItem(
                    'mDetails',
                    JSON.stringify({
                      sellerId: item?.quote?.sellerId,
                      name: item?.quote?.sellerName,
                      image: item?.quote?.sellerImage?.image,
                    })
                  );
                  window.location.href = '/app/message';
                } else {
                  toast.error('No Seller Exist!');
                }
              },
            },
          //  If item.openRFQ is false, include null for the first action
          // TabType === 'TransX' &&  {
          //   type: 'outlined',
          //   name: 'View All Shipment Price',
          //   handler: () => {

          //        (window.location.href = `/app/price_comparison`)

          //   },
          // },
          {
            type: 'outlined',
            name: 'View Details',
            handler: () => {
              TabType === 'Seller'
                ? item?.openRFQ
                  ? (window.location.href = `/app/rfq/view-details/ongoing/open/${item?.id}`)
                  : (window.location.href = `/app/rfq/view-details/ongoing/invited/${item?.id}`)
                : TabType === 'PPD'
                ? (window.location.href = `/app/rfq/view-details/ppd/quotes/${item?.id}`)
                : TabType === 'TransX'
                ? (window.location.href = `/app/rfq/view-details/transx/quotes/${item?.id}`)
                : '';
              let eventName = '';

              if (TabType === 'TransX') {
                eventName = BUYER_RFQGOX_ONGOINGDETAIL;
              } else if (TabType === 'PPD') {
                eventName = BUYER_RFQPPD_ONGOINGDETAIL;
              } else {
                eventName = BUYER_RFQSELLER_ONGOINGDETAIL;
              }

              trackMixpanelEvent(eventName, {
                rfqId: item?.id,
                rfqType: item?.openRFQ ? 'Open' : 'Invited',
              });
            },
          },
        ],
        labels: [
          {
            name: item?.openRFQ ? 'Open RFQ' : 'Invited RFQ',
            type: 'basic',
          },
          {
            name:
              TabType === 'Seller'
                ? 'Seller'
                : TabType === 'PPD'
                ? 'PPD'
                : TabType === 'TransX'
                ? 'GoX'
                : '',
            type: 'basic',
          },
          ...(item?.isSampleOrder
            ? [
                {
                  name: 'Sample Product',
                  type: 'basic',
                },
              ]
            : []),
        ],
      };
    });
    setRfqListLoading(false);
    setOngoingListData(list);
  };

  // must clause for query
  const mustClause = useMemo(() => {
    const clause = [
      { term: { buyerId: buyerID } },
      { term: { status: 'Ongoing_Discussion' } },
      { term: { createdFor: getCreatedFor(TabType) } },
      ...(TabType === 'Seller' && OngoingRFQFilter?.type
        ? [
            {
              term: {
                __typename:
                  OngoingRFQFilter?.type === 'Open' ? 'OpenRFQ' : 'InvitedRFQ',
              },
            },
          ]
        : []),
      ...(OngoingRFQFilter?.postedOn?.startDate &&
      OngoingRFQFilter?.postedOn?.endDate
        ? [
            {
              range: {
                createdAt: {
                  gte: OngoingRFQFilter?.postedOn?.startDate,
                  lte: OngoingRFQFilter?.postedOn?.endDate,
                },
              },
            },
          ]
        : []),
    ];

    return clause;
  }, [buyerID, TabType, OngoingRFQFilter, getCreatedFor]);

  // should clause for query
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

  // sort clause for query
  const sortClause = useMemo(() => {
    return [
      {
        createdAt: {
          order: OngoingRFQFilter?.sort === 'OLD_TO_NEW' ? 'asc' : 'desc',
        },
      },
    ];
  }, [OngoingRFQFilter?.sort]);

  // function to fetch elastic RFQ list data
  const fetchRFQList = async (TabType: string) => {
    // request query
    const requestQuery = {
      query: {
        bool: {
          must: mustClause,
          ...(shouldClause?.length > 0
            ? { should: shouldClause, minimum_should_match: 1 }
            : {}),
        },
      },
      sort: sortClause,
      from: currentPage * pageSize, // skip - current page index starts from 0
      size: pageSize, // limit - data per page
    };

    try {
      // elastic search query
      const response = await axios.post(
        `${ELASTIC_SEARCH_URL}/development-${TabType?.toLowerCase()}-rfq/_search`,
        requestQuery,
        elasticConfig
      );

      const elasticRFQList = response?.data?.hits?.hits?.map(
        (hit: any) => hit?._source
      );
      handleRFQList(elasticRFQList);
      setTotalHits(response?.data?.hits?.total?.value);
    } catch (err: any) {
      toast.error(err);
      console.error('Error fetching RFQ list:', err);
    }
  };

  // refetch data based on dependency
  useEffect(() => {
    if (!TabType) return;
    setRfqListLoading(true);
    fetchRFQList(TabType);
  }, [TabType, debouncedSearchTerm, OngoingRFQFilter, currentPage]);

  // set currentPage -> 0 if filter/search changes
  useEffect(() => {
    if (currentPage !== 0) setCurrentPage(0);
  }, [debouncedSearchTerm, OngoingRFQFilter]);

  return (
    <>
      <div>
        <div className="row container rfq-container1 p-0 m-0">
          <div className="col-2 pt-5 border-end">
            {/* RFQ filters */}
            <RFQFilterComponent
              filterProps={OngoingRFQFilter}
              setFilterProps={SetOngoingRFQFilter}
              showType={TabType === 'Seller'}
              showUpdateType
              status="Ongoing_Discussion"
              TabType={TabType}
            />
          </div>
          <div
            className={`col-10 ${
              OngoingListData && OngoingListData?.length > 0
                ? 'vh-100 overflow-scroll'
                : ''
            } `}
          >
            <Spinner show={rfqListLoading}>
              {/* RFQ list mapping */}
              {viewDetails && (
                <div className="d-flex justify-content-between detail-top-box2 border-0 ms-2 mb-n3">
                  <div
                    className="d-flex align-items-center cursor-pointer back-arrow-container"
                    onClick={() => setViewDetails(false)}
                  >
                    <i
                      className="fa fa-angle-left back-arrow"
                      style={{
                        fontSize: '25px',
                        marginRight: '10px',
                        color: '010101',
                      }}
                      aria-hidden="true"
                    ></i>
                    <h5 className="back-button m-0">Details</h5>
                  </div>
                </div>
              )}

              {!viewDetails && OngoingListData?.length !== 0 ? (
                OngoingListData?.map((item, index) => (
                  <RFQCard
                    data={item}
                    type="open"
                    key={item}
                    onView={() => {
                      TabType === 'Seller'
                        ? (window.location.href = '/app/rfq-details/open-rfq')
                        : TabType === 'PPD'
                        ? ''
                        : TabType === 'TransX'
                        ? ''
                        : '';
                    }}
                  />
                ))
              ) : (
                <div className="align-content-center h-100 justify-content-center py-3 text-center">
                  <h3 className="m-0 text-muted py-4">
                    <i className="fa fa-warning me-2" />
                    No List Found
                  </h3>
                </div>
              )}

              {/* pagination */}
              {OngoingListData?.length !== 0 && (
                <div className="mt-7">
                  <CustomPagination
                    totalItems={totalHits}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </Spinner>
          </div>
        </div>
      </div>
      <br />
    </>
  );
};

export default OngoingRFQ;
