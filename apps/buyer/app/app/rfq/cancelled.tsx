'use client';
// third party
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';
// custom
import { Spinner } from '@wtx/shared/ui';
import useRfq from './useRfq';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsModal from '../../../components/modal/view-detail-modal';
import RFQFilterComponent from './RFQFilterComponent';
import { formatDate, formatDecimalPrice } from 'apps/buyer/utils/functions';
import { ELASTIC_SEARCH_URL } from 'apps/buyer/constants/env';
import { CustomPagination } from 'apps/buyer/components';
// mix panel
import {
  BUYER_RFQGOX_REJECTED_DETAIL,
  BUYER_RFQPPD_REJECTED_DETAIL,
  BUYER_RFQSELLER_REJECTED_DETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';

const CancelledRFQ = (props: any) => {
  const { CancelSearchParam, TabType } = props;

  const { getCreatedFor, elasticConfig, buyerID, formatQuantity } = useRfq();
  const debouncedSearchTerm = useDebounce(CancelSearchParam, 1000); // 1s delay

  const [CancelListData, setCancelListData] = useState([]);
  const [rfqListLoading, setRfqListLoading] = useState<boolean>(false);
  // show cancel popup
  const [open, setOpen] = useState<{ show: boolean; reason: string }>({
    show: false,
    reason: '',
  });
  // pagination
  const pageSize = 5;
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalHits, setTotalHits] = useState<number>(0);

  // RFQ filter options
  const [CancelledRFQFilter, SetCancelledRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Cancelled',
    createdFor: getCreatedFor(TabType),
  });

  // function to handle page change
  const handlePageChange = (selectedPage: any) => {
    setCurrentPage(selectedPage);
  };

  // function to map RFQ list data
  const handleRFQList = (RaisedProduct: any) => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        title_value: `${item?.id}`,
        subtitle1:
          item?.stage === 'PO_Received'
            ? item?.quote?.productName
            : item?.productName || 'N/A',
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: formatQuantity(item?.quantity, item?.unit),
        reason: item?.reason,
        items: item?.openRFQ
          ? [
              TabType !== 'TransX' && {
                key: 'Source Quantity: ',
                value: formatQuantity(item?.quantity, item?.unit),
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: formatDate(item?.createdAt, 'D-MMM-YY, HH:mm'),
                index: 1,
              },
              {
                key: 'Cancelled On: ',
                value: formatDate(item?.updatedAt, 'D-MMM-YY, HH:mm'),
                index: 2,
              },
            ]
          : [
              {
                key: 'Source Quantity: ',
                value: formatQuantity(item?.quantity, item?.unit),
                index: 0,
              },
              {
                key: 'Seller Name: ',
                value: item?.sellerName || 'N/A',
                index: 0,
              },
              {
                key: 'Posted on: ',
                value: formatDate(item?.createdAt, 'D-MMM-YY, HH:mm'),
                index: 1,
              },
              {
                key: 'Cancelled On: ',
                value: formatDate(item?.updatedAt, 'D-MMM-YY, HH:mm'),
                index: 2,
              },
              {
                key: 'Overall Estimated Amount: ',
                value: formatDecimalPrice(
                  item?.productUnitPrice * item?.quantity
                ),
                index: 1,
              },
            ],
        actions: [
          {
            type: 'outlined',
            name: 'View Details',
            handler: () => {
              setOpen({ show: true, reason: item?.reason });
              let eventName = '';

              if (TabType === 'TransX') {
                eventName = BUYER_RFQGOX_REJECTED_DETAIL;
              } else if (TabType === 'PPD') {
                eventName = BUYER_RFQPPD_REJECTED_DETAIL;
              } else {
                eventName = BUYER_RFQSELLER_REJECTED_DETAIL;
              }

              trackMixpanelEvent(eventName, {
                rfqId: item?.id,
                rfqType: item?.openRFQ ? 'Open' : 'Invited',
              });
            },
          },
        ],

        labels: [
          // show open & invited for seller ?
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
    setCancelListData(list);
  };

  // must clause for query
  const mustClause = useMemo(() => {
    const clause = [
      { term: { buyerId: buyerID } },
      { term: { status: 'Cancelled' } },
      { term: { createdFor: getCreatedFor(TabType) } },
      ...(CancelledRFQFilter?.postedOn?.startDate &&
      CancelledRFQFilter?.postedOn?.endDate
        ? [
            {
              range: {
                updatedAt: {
                  gte: CancelledRFQFilter?.postedOn?.startDate,
                  lte: CancelledRFQFilter?.postedOn?.endDate,
                },
              },
            },
          ]
        : []),
    ];

    return clause;
  }, [buyerID, TabType, CancelledRFQFilter, getCreatedFor]);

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
        updatedAt: {
          order: CancelledRFQFilter?.sort === 'OLD_TO_NEW' ? 'asc' : 'desc',
        },
      },
    ];
  }, [CancelledRFQFilter?.sort]);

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
        `${ELASTIC_SEARCH_URL}${TabType?.toLowerCase()}-rfq/_search`,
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
  }, [TabType, debouncedSearchTerm, CancelledRFQFilter, currentPage]);

  // set currentPage -> 0 if filter/search changes
  useEffect(() => {
    if (currentPage !== 0) setCurrentPage(0);
  }, [debouncedSearchTerm, CancelledRFQFilter, currentPage]);

  return (
    <>
      <div>
        <div>
          <div className="row container rfq-container1 p-0 m-0">
            {/* RFQ filters */}
            <div className="col-12 col-md-2 pt-5  border-left-bottom">
              <RFQFilterComponent
                filterProps={CancelledRFQFilter}
                setFilterProps={SetCancelledRFQFilter}
                status="Cancelled"
                TabType={TabType}
                dateLabel="Cancelled On"
              />
            </div>
            <div
              className={`col-12 col-md-9 ms-md-8 ${
                CancelListData && CancelListData?.length > 0
                  ? ' overflow-scroll'
                  : ''
              } `}
            >
              <Spinner show={rfqListLoading}>
                <div className="d-flex flex-column h-100 justify-content-between">
                  {/* RFQ list mapping */}
                  <div>
                    {CancelListData?.length !== 0 ? (
                      CancelListData?.map((item: any) => (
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
                  </div>
                  {/* pagination */}
                  {CancelListData?.length !== 0 && (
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
          {open?.show && (
            <ViewDetailsModal detail={open?.reason} setOpen={setOpen} />
          )}
        </div>
      </div>
      <br />
    </>
  );
};

export default CancelledRFQ;
