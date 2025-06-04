'use client';
// third-party
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import axios from 'axios';
// custom
import useRfq from './useRfq';
import { Spinner } from '@wtx/shared/ui';
import RFQCard from '../../../components/cards/rfq-card-1';
import ConfirmationModal from '../../../components/modal/confirmation-modal';
import CancelOpenRfq from '../../../components/modal/cancel-rfq-modal';
import { formatDecimalPrice } from './accepted-action-needed';
import RFQFilterComponent from './RFQFilterComponent';
import { ELASTIC_SEARCH_URL } from 'apps/buyer/constants/env';
import { formatDate } from 'apps/buyer/utils/functions';
import { CustomPagination } from 'apps/buyer/components';
// mix-panel events
import {
  BUYER_RFQGOX_RAISECANCELRFQ,
  BUYER_RFQGOX_RAISEOPENGOXRFQVIEW_DETAIL,
  BUYER_RFQPPD_RAISECANCELRFQ,
  BUYER_RFQPPD_RAISEOPENPPDRFQVIEW_DETAIL,
  BUYER_RFQSELLER_RAISECANCELRFQ,
  BUYER_RFQSELLER_RAISEINVITEDPPDRFQVIEW_DETAIL,
  BUYER_RFQSELLER_RAISEOPENRFQVIEW_DETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';

const RaisedRFQ = (props: any) => {
  const { getCreatedFor, elasticConfig, buyerID } = useRfq();
  const { RaisedSearchParam, TabType } = props;

  const [raisedListData, setRaisedListData] = useState([]);
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rfqListLoading, setRfqListLoading] = useState<boolean>(false);
  const [rfqType, setRfqType] = useState<any>({});
  // pagination
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState(5);
  const [totalHits, setTotalHits] = useState<number>(0);

  // RFQ filter options
  const [raisedRFQFilter, setRaisedRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Raised',
    createdFor: getCreatedFor(TabType),
  });

  const currentDate = new Date();

  // function to handle page change
  const handlePageChange = (selectedPage: any) => {
    setCurrentPage(selectedPage);
  };

  // function to map RFQ list data
  const handleRFQList = (RaisedProduct: any) => {
    const list = RaisedProduct?.map((item: any) => {
      return {
        title: 'RFQ ID:',
        title_value: ` ${item?.id}`,
        subtitle1: item?.productName,
        subtitle2: 'Quantity Ordered: ',
        subtitle2_value: `${item?.quantity} ${item?.unit}`,
        items:
          // item?.openRFQ
          item?.__typename === 'OpenRFQ'
            ? [
                TabType !== 'TransX' && {
                  key: 'Source Quantity: ',
                  value: `${item?.quantity} ${item?.unit}`,
                  index: 0,
                },
                {
                  key: 'Posted on: ',
                  value: formatDate(item?.createdAt, 'D-MMM-YY, HH:mm'),
                  index: 1,
                },
              ]
            : [
                {
                  key: 'Quantity Ordered: ',
                  value: `${item?.quantity} ${item?.unit}`,
                  index: 0,
                },
                {
                  key: 'Amount: ',
                  value: formatDecimalPrice(
                    item?.productUnitPrice * item?.quantity
                  ),
                  index: 0,
                },
                {
                  key: 'Sent to: ',
                  value: item?.sellerName,
                  index: 0,
                },
                {
                  key: 'Posted on: ',
                  value: formatDate(item?.createdAt, 'D-MMM-YY, HH:mm'),
                  index: 1,
                },
                {
                  key: 'RFQ Expiry Date: ',
                  value: formatDate(item?.expiryDate, 'D-MMM-YY, HH:mm'),
                  index: 1,
                },
              ],

        actions:
          item?.__typename === 'OpenRFQ'
            ? [
                {
                  type: 'outlined',
                  name: 'Cancel RFQ',
                  handler: () => {
                    setCancelOpen(true);
                    setRfqType({
                      id: item?.id,
                      type: item?.__typename === 'OpenRFQ' ? 'Open' : 'Invited',
                    });
                    let eventName = '';

                    if (TabType === 'TransX') {
                      eventName = BUYER_RFQGOX_RAISECANCELRFQ;
                    } else if (TabType === 'PPD') {
                      eventName = BUYER_RFQPPD_RAISECANCELRFQ;
                    } else {
                      eventName = BUYER_RFQSELLER_RAISECANCELRFQ;
                    }

                    trackMixpanelEvent(eventName, {
                      rfqId: item?.id,
                      rfqType:
                        item?.__typename === 'OpenRFQ' ? 'Open' : 'Invited',
                    });
                  },
                },
                {
                  type: 'outlined',
                  name: 'View Details',
                  handler: () => {
                    TabType === 'Seller'
                      ? (window.location.href = `/app/rfq/view-details/raised/open/${item?.id}`)
                      : TabType === 'PPD'
                      ? (window.location.href = `/app/rfq/raise-rfq-ppd?id=${item?.id}`)
                      : TabType === 'TransX'
                      ? (window.location.href = `/app/rfq/raise-rfq-transx?id=${item?.id}`)
                      : '';
                    let eventName = '';

                    if (TabType === 'TransX') {
                      eventName = BUYER_RFQGOX_RAISEOPENGOXRFQVIEW_DETAIL;
                    } else if (TabType === 'PPD') {
                      eventName = BUYER_RFQPPD_RAISEOPENPPDRFQVIEW_DETAIL;
                    } else {
                      eventName = BUYER_RFQSELLER_RAISEOPENRFQVIEW_DETAIL;
                    }

                    trackMixpanelEvent(eventName, {
                      rfqId: item?.id,
                      rfqType:
                        item?.__typename === 'OpenRFQ' ? 'Open' : 'Invited',
                    });
                  },
                },
              ]
            : [
                {
                  type: 'outlined',
                  name:
                    currentDate > new Date(item?.expiryDate)
                      ? 'Raise Again'
                      : 'Cancel RFQ',
                  handler: () => {
                    if (!(currentDate > new Date(item?.expiryDate))) {
                      setCancelOpen(true);
                      setRfqType({
                        id: item?.id,
                        type:
                          item?.__typename === 'OpenRFQ' ? 'Open' : 'Invited',
                      });
                    } else {
                      TabType === 'Seller'
                        ? (window.location.href = `/app/rfq/raise-again/${
                            item?.id
                          }/${
                            item?.__typename === 'OpenRFQ' ? 'Open' : 'Invited'
                          }`)
                        : TabType === 'PPD'
                        ? ''
                        : TabType === 'TransX'
                        ? ''
                        : '';
                    }
                  },
                },
                {
                  type: 'outlined',
                  name: 'View Details',
                  handler: () => {
                    TabType === 'Seller'
                      ? (window.location.href = `/app/rfq/view-details/raised/invited/${item?.id}`)
                      : TabType === 'PPD'
                      ? ''
                      : TabType === 'TransX'
                      ? ''
                      : '';
                    trackMixpanelEvent(
                      BUYER_RFQSELLER_RAISEINVITEDPPDRFQVIEW_DETAIL,
                      {
                        rfqId: item?.id,
                        rfqType:
                          item?.__typename === 'OpenRFQ' ? 'Open' : 'Invited',
                      }
                    );
                  },
                },
              ],

        labels: [
          {
            name: item?.__typename === 'OpenRFQ' ? 'Open RFQ' : 'Invited RFQ',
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
        ],
      };
    });
    setRfqListLoading(false);
    setRaisedListData(list);
  };

  // function to fetch elastic RFQ list data
  const fetchRFQList = async (TabType: string) => {
    // must clause for query
    const mustClause = [
      { term: { buyerId: buyerID } },
      { terms: { status: ['Open', 'Raised'] } },
      { term: { createdFor: getCreatedFor(TabType) } },
      ...(TabType === 'Seller' && raisedRFQFilter?.type
        ? [
            {
              term: {
                __typename:
                  raisedRFQFilter.type === 'Open' ? 'OpenRFQ' : 'InvitedRFQ',
              },
            },
          ]
        : []),
      ...(raisedRFQFilter?.active !== undefined
        ? [
            {
              range: {
                expiryDate: {
                  [raisedRFQFilter?.active ? 'gte' : 'lt']: 'now',
                },
              },
            },
          ]
        : []),
      ...(raisedRFQFilter?.postedOn?.startDate &&
      raisedRFQFilter?.postedOn?.endDate
        ? [
            {
              range: {
                createdAt: {
                  gte: raisedRFQFilter?.postedOn?.startDate,
                  lte: raisedRFQFilter?.postedOn?.endDate,
                },
              },
            },
          ]
        : []),
    ];
    // should clause for query
    const shouldClause = RaisedSearchParam
      ? [
          {
            wildcard: {
              productName: {
                value: `*${RaisedSearchParam}*`,
                case_insensitive: true,
              },
            },
          },
          {
            wildcard: {
              id: {
                value: `*${RaisedSearchParam}*`,
                case_insensitive: true,
              },
            },
          },
        ]
      : [];
    // sorting for list
    const sortClause = [
      {
        createdAt: {
          order: raisedRFQFilter?.sort === 'OLD_TO_NEW' ? 'asc' : 'desc',
        },
      },
    ];

    // request query
    const requestQuery = {
      query: {
        bool: {
          must: mustClause,
          ...(shouldClause.length > 0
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
    } catch (error) {
      console.error('Error fetching RFQ list:', error);
    } finally {
      //
    }
  };

  // refetch data based on dependency
  useEffect(() => {
    if (TabType) {
      setRfqListLoading(true);
      fetchRFQList(TabType);
    }
  }, [TabType, RaisedSearchParam, raisedRFQFilter, currentPage]);

  // set currentPage -> 0 if searchValue changes
  useEffect(() => {
    setCurrentPage(0);
  }, [RaisedSearchParam]);

  return (
    <>
      <div>
        <div className="row container rfq-container1 p-0 m-0">
          {/* raised RFQ filters */}
          <div className="col-2 pt-5 border-end">
            <RFQFilterComponent
              filterProps={raisedRFQFilter}
              setFilterProps={setRaisedRFQFilter}
              showType={TabType === 'Seller'}
              showStatus
              status="Raised"
              TabType={TabType}
              setCurrentPage={setCurrentPage}
            />
          </div>
          <div
            className={`col-10 mb-5 ${
              raisedListData && raisedListData?.length > 0
                ? ' overflow-scroll'
                : ''
            } `}
          >
            <Spinner show={rfqListLoading}>
              <div className="d-flex flex-column h-100 justify-content-between">
                {/* RFQ list mapping */}
                {raisedListData?.length !== 0 ? (
                  raisedListData?.map((item: any) => (
                    <RFQCard
                      data={item}
                      type="open"
                      key={item}
                      TabType={TabType}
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
                {raisedListData?.length !== 0 && (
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

        {/* cancel RFQ confirmation */}
        {open && (
          <ConfirmationModal
            title="Cancel Confirmation"
            subtitle="Are you sure you want to cancel this RFQ?"
            btnName1="Yes"
            btnName2="No"
            onClose={() => setOpen(false)}
            successHandler={() => {
              toast.success('RFQ cancelled successfully!');
              setOpen(false);
              setCancelOpen(false);
            }}
          />
        )}

        {/* cancel RFQ */}
        {cancelOpen && (
          <CancelOpenRfq
            rfqId={rfqType?.id}
            refetch={fetchRFQList}
            rfqType={
              TabType === 'Seller'
                ? rfqType?.type
                : TabType === 'PPD'
                ? 'Ppd'
                : 'Open'
            }
            onClose={() => setCancelOpen(false)}
            onOpen={() => {
              setOpen(true);
              setCancelOpen(false);
            }}
          />
        )}
      </div>
    </>
  );
};

export default RaisedRFQ;
