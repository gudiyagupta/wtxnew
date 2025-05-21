'use client';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { BUYER_GET_RFQ_LIST } from '../../../graphql/queries';
import RFQCard from '../../../components/cards/rfq-card-1';
import RFQFilterComponent from './RFQFilterComponent';
import useRfq from './useRfq';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQGOX_ACCEPTED_MESSAGE, BUYER_RFQGOX_ACCEPTEDVIEW_DETAIL, BUYER_RFQPPD_ACCEPTED_MESSAGE, BUYER_RFQPPD_ACCEPTEDVIEW_DETAIL, BUYER_RFQSELLER_ACCEPTED_MESSAGE, BUYER_RFQSELLER_ACCEPTEDVIEW_DETAIL } from 'apps/buyer/constants/mix_panel_constant';
export const formatDecimalPrice = (price: any) => {
  // Check if the number is an integer
  if (Number.isInteger(price)) {
    return `$ ${price}`;
  } else {
    // Format the number to 2 decimal places
    return `$ ${price?.toFixed(2)}`;
  }
};

const AcceptedActionNeeded = (props: any) => {
  const { getCreatedFor } = useRfq();

  const [SellerAccepredData, setSellerAcceptedData] = useState([]);
  const [SearchLoading, setsearchloading] = useState<boolean>(true);
  const { SellerAccepredsearchParam, TabType } = props;
  const currentDate = new Date();

  // RFQ filter options
  const [acceptedRFQFilter, SetAcceptedRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Accepted',
    createdFor: getCreatedFor(TabType),
  });

  // API - accepted RFQ list
  const {
    loading,
    data: RaisedData,
    refetch,
  } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: acceptedRFQFilter,
    },
    fetchPolicy: 'network-only',
  });

  const RaisedProduct = RaisedData?.searchRFQ?.items;
  useEffect(() => {
    refetch();
  }, [TabType, acceptedRFQFilter]);
  const getRaisedList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (SellerAccepredsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
            return {
              title: 'PO ID:',
              title_value:
                TabType === 'Seller'
                  ? `# ${item?.sellerPoId}`
                  : TabType === 'PPD'
                  ? `# ${item?.ppdPoId}`
                  : TabType === 'TransX'
                  ? `# ${item?.poId}`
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
                      // `$ ${item?.quote?.overallPrice?.toFixed(2)}`
                      index: 1,
                    },
                  ],

              actions: [
                // (!item?.ppdRFQId && !item?.quote?.isLogisticAssign) && {
                //   type: 'outlined',
                //   name: 'Raise RFQ',
                //   handler: () => {
                //     localStorage.setItem(
                //       'raise-rfq-details',
                //       JSON.stringify(item)
                //     );
                //     window.location.href=`/app/rfq/raise-rfq`
                //     // router.push(`/app/rfq/raise-rfq`);
                //   },
                // },
                // currentDate > new Date(item?.expiryDate) &&
                //   !item?.ppdPoId &&
                //   item?.ppdRFQId && {
                //     type: 'outlined',
                //     name: 'Raise Again',
                //     handler: () => {
                //       localStorage.setItem(
                //         'raise-rfq-details',
                //         JSON.stringify(item)
                //       );
                //       window.location.href=`/app/rfq/raise-rfq`
                //       // router.push(`/app/rfq/raise-rfq`);
                //     },
                //   },
                // !item?.ppdPoId &&
                //   item?.ppdRFQId &&
                // {
                //     type: 'outlined',
                //     name: 'Raise Again',
                //     handler: () => {
                //       router.push(
                //         `/app/rfq/raise-again/${item?.id}/${
                //           item?.openRFQ ? 'Open' : 'Invited'
                //         }`
                //       );
                //     },
                //   },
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
                             trackMixpanelEvent(BUYER_RFQSELLER_ACCEPTED_MESSAGE,{
                            sellerId: item?.quote?.sellerId,
                            name: item?.quote?.sellerName,
                             });
                        window.location.href = '/app/message';
                        // router.push('/app/message');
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
                          trackMixpanelEvent(BUYER_RFQPPD_ACCEPTED_MESSAGE,{
                          ppdId: item?.quote?.ppdId,
                            name: item?.quote?.ppdName,
                             });
                        window.location.href = '/app/message';
                        // router.push('/app/message');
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
                         trackMixpanelEvent(BUYER_RFQGOX_ACCEPTED_MESSAGE,{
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
                          eventName =BUYER_RFQGOX_ACCEPTEDVIEW_DETAIL;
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
                // {
                //   name:
                //     TabType === 'Seller'
                //       ? 'Seller'
                //       : TabType === 'PPD'
                //       ? 'PPD'
                //       : '',
                //   type: 'basic',
                // },
                // {
                //   name:
                //     TabType === 'Seller'
                //       ? 'Seller PO Received'
                //       : TabType === 'PPD'
                //       ? 'PPD PO Received'
                //       : '',
                //   type: 'basic',
                // },
                // item?.ppdRFQId || item?.quote?.isLogisticAssign
                //   ? ''
                //   : {
                //       name: 'Action Needed',
                //       type: 'basic',
                //     },
              ],
            };
          });
          setsearchloading(false);
          setSellerAcceptedData(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = SellerAccepredsearchParam.toLowerCase();
            console.log('prodcut', product);
            const matchesName =
              TabType === 'Seller'
                ? product?.quote?.productName.toLowerCase().includes(searchTerm)
                : TabType === 'PPD'
                ? product?.productName.toLowerCase().includes(searchTerm)
                : TabType === 'TransX'
                ? product?.productName.toLowerCase().includes(searchTerm)
                : '';
            const matchesRFQID =
              TabType === 'Seller'
                ? product.sellerPoId?.toLowerCase().includes(searchTerm)
                : TabType === 'TransX'
                ? product.poId?.toLowerCase().includes(searchTerm)
                : '';
            const matchesPPDID = product.ppdPoId
              ?.toLowerCase()
              .includes(searchTerm);
            return matchesName || matchesRFQID || matchesPPDID;
          });
          const FilteredData = filtered?.map((item: any) => {
            return {
              title: 'PO ID:',
              title_value:
                TabType === 'Seller'
                  ? `# ${item?.sellerPoId}`
                  : TabType === 'PPD'
                  ? `# ${item?.ppdPoId}`
                  : TabType === 'TransX'
                  ? `# ${item?.poId}`
                  : '',
              subtitle1:
                TabType === 'Seller'
                  ? item?.quote?.productName
                  : TabType === 'PPD'
                  ? item?.productName
                  : TabType === 'TransX'
                  ? `# ${item?.productName}`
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
                    },
                  ],

              actions: [
                // (!item?.ppdRFQId && !item?.quote?.isLogisticAssign) && {
                //   type: 'outlined',
                //   name: 'Raise RFQ',
                //   handler: () => {
                //     localStorage.setItem(
                //       'raise-rfq-details',
                //       JSON.stringify(item)
                //     );
                //     window.location.href=`/app/rfq/raise-rfq`
                //     // router.push(`/app/rfq/raise-rfq`);
                //   },
                // },
                // currentDate > new Date(item?.expiryDate) &&
                //   !item?.ppdPoId &&
                //   item?.ppdRFQId && {
                //     type: 'outlined',
                //     name: 'Raise Again',
                //     handler: () => {
                //       localStorage.setItem(
                //         'raise-rfq-details',
                //         JSON.stringify(item)
                //       );
                //       window.location.href=`/app/rfq/raise-rfq`
                //       // router.push(`/app/rfq/raise-rfq`);
                //     },
                //   },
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
                             trackMixpanelEvent(BUYER_RFQSELLER_ACCEPTED_MESSAGE,{
                            sellerId: item?.quote?.sellerId,
                            name: item?.quote?.sellerName,
                             });
                        window.location.href = '/app/message';
                        // router.push('/app/message');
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
                          trackMixpanelEvent(BUYER_RFQPPD_ACCEPTED_MESSAGE,{
                          ppdId: item?.quote?.ppdId,
                            name: item?.quote?.ppdName,
                             });
                        window.location.href = '/app/message';
                        // router.push('/app/message');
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
                         trackMixpanelEvent(BUYER_RFQGOX_ACCEPTED_MESSAGE,{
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
                      ? (window.location.href = `/app/rfq/view-details/accepted/ppd/received/${item?.sellerPoId}`)
                      : TabType === 'TransX'
                      ? (window.location.href = `/app/rfq/view-details/accepted/transx/${item?.poId}`)
                      : '';
                        let eventName = '';

                        if (TabType === 'TransX') {
                          eventName =BUYER_RFQGOX_ACCEPTEDVIEW_DETAIL;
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
                // {
                //   name: 'Seller',
                //   type: 'basic',
                // },
                // {
                //   name: 'Seller PO Received',
                //   type: 'basic',
                // },
                // item?.ppdRFQId || item?.quote?.isLogisticAssign
                //   ? ''
                //   : {
                //       name: 'Action Needed',
                //       type: 'basic',
                //     },
              ],
            };
          });
          setsearchloading(false);
          setSellerAcceptedData(FilteredData);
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
  }, [SellerAccepredsearchParam, RaisedProduct]);

  return (
    <>
      <div>
        <div>
          <div className="row container rfq-container1 p-0 m-0">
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
                SellerAccepredData && SellerAccepredData?.length > 0
                  ? 'vh-100 overflow-scroll'
                  : ''
              } `}
            >
              <Spinner show={loading || SearchLoading}>
                <div className="h-100">
                  {SellerAccepredData?.length !== 0 ? (
                    SellerAccepredData?.map((item) => (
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
              </Spinner>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AcceptedActionNeeded;
