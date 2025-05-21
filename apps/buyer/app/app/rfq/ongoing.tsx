'use client';
import { useQuery } from '@apollo/client';
import React, { useEffect } from 'react';
import { useState } from 'react';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';

import RFQCard from '../../../components/cards/rfq-card-1';
import { BUYER_GET_RFQ_LIST } from '../../../graphql/queries/index';
import { formatDecimalPrice } from './accepted-action-needed';
import RFQFilterComponent from './RFQFilterComponent';
import useRfq from './useRfq';
import {
  BUYER_RFQGOX_ACCEPTED_DETAIL,
  BUYER_RFQGOX_ONGOINGDETAIL,
  BUYER_RFQPPD_ONGOINGDETAIL,
  BUYER_RFQSELLER_ONGOINGDETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';

const OngoingRFQ = (props: any) => {
  const { getCreatedFor } = useRfq();

  const { viewDetails, setViewDetails, OngoingsearchParam, TabType } = props;
  const [OngoingListData, setOngoingListData] = useState([]);
  const [SearchLoading, setsearchloading] = useState<boolean>(true);

  // RFQ filter options
  const [OngoingRFQFilter, SetOngoingRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Ongoing_Discussion',
    createdFor: getCreatedFor(TabType),
  });

  // API - ongoing RFQ list
  const {
    loading,
    data: RaisedData,
    refetch,
  } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: OngoingRFQFilter,
    },
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    refetch();
  }, [TabType, OngoingRFQFilter]);

  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (OngoingsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              successText: item?.quote?.quoteUpdated
                ? 'Quote Updated'
                : item?.quote?.newQuote
                ? 'New Quote Received'
                : '',

              title_value: `# ${item?.id}`,
              subtitle1: item?.productName,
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
          setsearchloading(false);
          setOngoingListData(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = OngoingsearchParam.toLowerCase();

            const matchesName = product.productName
              .toLowerCase()
              .includes(searchTerm);

            const matchesRFQID = product.id?.toLowerCase().includes(searchTerm);
            return matchesName || matchesRFQID;
          });
          const FilteredData = filtered?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              title_value: `# ${item?.id}`,
              subtitle1: item?.productName,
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
                !item.openRFQ
                  ? {
                      type: 'outlined',
                      name: 'Message',
                      handler: () => {
                        // Handler function for the Message action when item.openRFQ is true
                        // Need attention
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
                          // router.push('/app/message');
                        } else {
                          toast.error('No Seller Exist!');
                        }
                      },
                    }
                  : null, // If item.openRFQ is false, include null for the first action
                {
                  type: 'outlined',
                  name: 'View Details',
                  handler: () => {
                    TabType === 'Seller'
                      ? item?.openRFQ
                        ? (window.location.href = `/app/rfq/view-details/ongoing/open/${item?.id}`)
                        : (window.location.href = `/app/rfq/view-details/ongoing/invited/${item?.id}`)
                      : TabType === 'PPD'
                      ? (window.location.href = `/app/rfq/view-details/ppd/ongoing/${item?.id}`)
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
              ],
            };
          });
          setsearchloading(false);
          setOngoingListData(FilteredData);
        }
      }
    } catch (error) {
      console.log(error);
      setsearchloading(false);
    }
  };
  useEffect(() => {
    if (RaisedProduct) {
      const timer = setTimeout(() => {
        getRaisedList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [OngoingsearchParam, RaisedProduct]);

  return (
    <>
      <div>
        <div className="row container rfq-container1 p-0 m-0">
          <div className="col-2 pt-5 border-end">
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
            <Spinner show={loading || SearchLoading}>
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
            </Spinner>
          </div>
        </div>
      </div>
      <br />
    </>
  );
};

export default OngoingRFQ;
