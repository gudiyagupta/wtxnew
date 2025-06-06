'use client';
// third party
import { useEffect, useMemo, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import toast from 'react-hot-toast';
import axios from 'axios';
// custom
import useRfq from './useRfq';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import { ELASTIC_SEARCH_URL } from 'apps/buyer/constants/env';
import RFQCard from '../../../components/cards/rfq-card-1';
import RFQFilterComponent from './RFQFilterComponent';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import { CustomPagination } from 'apps/buyer/components';
// mix panel
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_RFQGOX_ACCEPTED_MESSAGE,
  BUYER_RFQGOX_ACCEPTEDVIEW_DETAIL,
  BUYER_RFQPPD_ACCEPTED_MESSAGE,
  BUYER_RFQPPD_ACCEPTEDVIEW_DETAIL,
  BUYER_RFQSELLER_ACCEPTED_MESSAGE,
  BUYER_RFQSELLER_ACCEPTEDVIEW_DETAIL,
} from 'apps/buyer/constants/mix_panel_constant';

const AcceptedActionNeeded = (props: any) => {
  const { SellerAcceptedSearchParam, TabType } = props;

  const { getCreatedFor, elasticConfig, buyerID } = useRfq();
  const debouncedSearchTerm = useDebounce(SellerAcceptedSearchParam, 1000); // 1s delay

  const [rfqListLoading, setRfqListLoading] = useState<boolean>(false);
  const [sellerAcceptedData, setSellerAcceptedData] = useState([]);
  // pagination
  const pageSize = 5;
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalHits, setTotalHits] = useState<number>(0);

  // RFQ filter options
  const [acceptedRFQFilter, SetAcceptedRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Accepted',
    createdFor: getCreatedFor(TabType),
  });

  // function to handle page change
  const handlePageChange = (selectedPage: any) => {
    setCurrentPage(selectedPage);
  };

  // function to map RFQ list data
  const handleRFQList = (RaisedProduct: any) => {
    if (RaisedProduct) {
      const list = RaisedProduct?.map((item: any) => {
        return {
          title: 'PO ID:',
          title_value:
            TabType === 'Seller'
              ? `${item?.sellerPoId}`
              : TabType === 'PPD'
              ? `${item?.ppdPoId}`
              : TabType === 'TransX'
              ? `${item?.poId}`
              : '',
          subtitle1:
            TabType === 'Seller'
              ? item?.quote?.productName
              : TabType === 'PPD'
              ? item?.productName
              : TabType === 'TransX'
              ? item?.productName
              : '',
          subtitle2: 'Quantity Ordered: ',
          subtitle2_value: `${item?.quantity} ${item?.unit}`,
          items: item?.openRFQ
            ? [
                TabType !== 'TransX' && {
                  key: 'Source Quantity: ',
                  value: `${item?.quantity} ${item?.unit}`,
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
                  key: 'Accepted On: ',
                  value: moment(item?.updatedAt)
                    .local()
                    .format('D-MMM-YY, HH:mm')
                    .toString(),
                  index: 2,
                },
              ]
            : [
                {
                  key: 'Source Quantity: ',
                  value: `${item?.quantity} ${item?.unit}`,
                  index: 0,
                },
                {
                  key: 'Seller Name: ',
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
                  key: 'Accepted On: ',
                  value: moment(item?.updatedAt)
                    .local()
                    .format('D-MMM-YY, HH:mm')
                    .toString(),
                  index: 2,
                },
                {
                  key: 'Overall Estimated Amount: ',
                  value: formatDecimalPrice(item?.quote?.overallPrice),
                  index: 1,
                  // item?.acceptedQuote?.quoteDetails?.overallPrice
                },
              ],

          actions: [
            {
              type: 'outlined',
              name: 'Message',
              handler: () => {
                // Handler function for the Message action when item.openRFQ is true
                if (TabType === 'Seller') {
                  if (item?.quote?.sellerId) {
                    localStorage.setItem(
                      'mDetails',
                      JSON.stringify({
                        sellerId: item?.quote?.sellerId,
                        name: item?.quote?.sellerName,
                        image: item?.quote?.sellerImage?.image,
                      })
                    );
                    trackMixpanelEvent(BUYER_RFQSELLER_ACCEPTED_MESSAGE, {
                      sellerId: item?.quote?.sellerId,
                      name: item?.quote?.sellerName,
                    });
                    window.location.href = '/app/message';
                  } else {
                    toast.error('No Seller Exist!');
                  }
                } else if (TabType === 'PPD') {
                  if (item?.quote?.ppdId) {
                    localStorage.setItem(
                      'mDetails',
                      JSON.stringify({
                        ppdId: item?.quote?.ppdId,
                        name: item?.quote?.ppdName,
                        image: item?.quote?.ppdImage?.image,
                      })
                    );
                    trackMixpanelEvent(BUYER_RFQPPD_ACCEPTED_MESSAGE, {
                      ppdId: item?.quote?.ppdId,
                      name: item?.quote?.ppdName,
                    });
                    window.location.href = '/app/message';
                  } else {
                    toast.error('No PPD Exist!');
                  }
                } else if (TabType === 'TransX') {
                  if (item?.quote?.transxId) {
                    localStorage.setItem(
                      'mDetails',
                      JSON.stringify({
                        transxId: item?.quote?.transxId,
                        name: item?.quote?.transxName,
                        image: item?.quote?.transxImage?.image,
                      })
                    );
                    trackMixpanelEvent(BUYER_RFQGOX_ACCEPTED_MESSAGE, {
                      transxId: item?.quote?.transxId,
                      name: item?.quote?.transxName,
                    });
                    window.location.href = '/app/message';
                  } else {
                    toast.error('No GoX ID Exist!');
                  }
                }
              },
            },
            {
              type: 'outlined',
              name: 'View Details',
              handler: () => {
                TabType === 'Seller'
                  ? (window.location.href = `/app/rfq/view-details/accepted/seller/${item?.sellerPoId}`)
                  : TabType === 'PPD'
                  ? (window.location.href = `/app/rfq/view-details/accepted/ppd/received/${item?.ppdPoId}`)
                  : TabType === 'TransX'
                  ? (window.location.href = `/app/rfq/view-details/accepted/transx/${item?.poId}`)
                  : '';
                let eventName = '';

                if (TabType === 'TransX') {
                  eventName = BUYER_RFQGOX_ACCEPTEDVIEW_DETAIL;
                } else if (TabType === 'PPD') {
                  eventName = BUYER_RFQPPD_ACCEPTEDVIEW_DETAIL;
                } else {
                  eventName = BUYER_RFQSELLER_ACCEPTEDVIEW_DETAIL;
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
      setSellerAcceptedData(list);
    }
  };

  // must clause for query
  const mustClause = useMemo(() => {
    const clause = [
      { term: { buyerId: buyerID } },
      { term: { status: 'Accepted' } },
      { term: { createdFor: getCreatedFor(TabType) } },
      ...(TabType === 'Seller' && acceptedRFQFilter?.type
        ? [
            {
              term: {
                __typename:
                  acceptedRFQFilter?.type === 'Open' ? 'OpenRFQ' : 'InvitedRFQ',
              },
            },
          ]
        : []),
      ...(acceptedRFQFilter?.postedOn?.startDate &&
      acceptedRFQFilter?.postedOn?.endDate
        ? [
            {
              range: {
                createdAt: {
                  gte: acceptedRFQFilter?.postedOn?.startDate,
                  lte: acceptedRFQFilter?.postedOn?.endDate,
                },
              },
            },
          ]
        : []),
    ];

    return clause;
  }, [buyerID, TabType, acceptedRFQFilter, getCreatedFor]);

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
          order: acceptedRFQFilter?.sort === 'OLD_TO_NEW' ? 'asc' : 'desc',
        },
      },
    ];
  }, [acceptedRFQFilter?.sort]);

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
  }, [TabType, debouncedSearchTerm, acceptedRFQFilter, currentPage]);

  // set currentPage -> 0 if filter/search changes
  useEffect(() => {
    if (currentPage !== 0) setCurrentPage(0);
  }, [debouncedSearchTerm, acceptedRFQFilter]);

  return (
    <>
      <div>
        <div>
          <div className="row container rfq-container1 p-0 m-0">
            {/* RFQ filters */}
            <div className="col-2 pt-5 border-end">
              <RFQFilterComponent
                filterProps={acceptedRFQFilter}
                setFilterProps={SetAcceptedRFQFilter}
                showType={TabType === 'Seller'}
                dateLabel="Accepted On"
                status="Accepted"
                TabType={TabType}
              />
            </div>
            <div
              className={`col-10 ${
                sellerAcceptedData && sellerAcceptedData?.length > 0
                  ? 'overflow-scroll'
                  : ''
              } `}
            >
              <Spinner show={rfqListLoading}>
                <div className="d-flex flex-column h-100 justify-content-between">
                  {/* RFQ list mapping */}
                  {sellerAcceptedData?.length !== 0 ? (
                    sellerAcceptedData?.map((item) => (
                      <RFQCard
                        data={item}
                        type="open"
                        key={item}
                        onView={() => {
                          TabType === 'Seller'
                            ? (window.location.href =
                                '/app/rfq-details/open-rfq')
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
                  {sellerAcceptedData?.length !== 0 && (
                    <div className="mt-7">
                      <CustomPagination
                        totalItems={totalHits}
                        currentPage={currentPage}
                        pageSize={pageSize}
                        onPageChange={handlePageChange}
                      />
                    </div>
                  )}
                </div>
              </Spinner>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AcceptedActionNeeded;
