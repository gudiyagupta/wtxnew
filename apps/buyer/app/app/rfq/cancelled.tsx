'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { BUYER_GET_RFQ_LIST } from 'apps/buyer/graphql/queries';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

import RFQCard from '../../../components/cards/rfq-card-1';
import ViewDetailsModal from '../../../components/modal/view-detail-modal';
import { formatDecimalPrice } from './accepted-action-needed';
import RFQFilterComponent from './RFQFilterComponent';
import useRfq from './useRfq';
import {
  BUYER_RFQGOX_REJECTED_DETAIL,
  BUYER_RFQPPD_REJECTED_DETAIL,
  BUYER_RFQSELLER_REJECTED_DETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';

const CancelledRFQ = (props: any) => {
  const { getCreatedFor } = useRfq();

  const [CancelListdata, setCancelListData] = useState([]);
  const [detail, setDetail] = useState([]);
  const [open, setOpen] = useState(false);
  const [SearchLoading, setsearchloading] = useState<boolean>(true);
  const { CancelsearchParam, TabType } = props;

  // RFQ filter options
  const [CancelledRFQFilter, SetCancelledRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Cancelled',
    createdFor: getCreatedFor(TabType),
  });

  // API - cancelled RFQ list
  const {
    loading,
    data: RaisedData,
    refetch,
  } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: CancelledRFQFilter,
    },
    fetchPolicy: 'network-only',
  });

  const handleDetail = (id: any) => {
    setOpen(true);
    const FilterReason = RaisedData?.searchRFQ?.items?.filter(
      (item: any) => item?.id === id
    );
    setDetail(FilterReason);
  };
  useEffect(() => {
    refetch();
  }, [TabType, CancelledRFQFilter]);

  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getCancelledList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (CancelsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
            return {
              title: 'RFQ ID:',
              title_value: `# ${item?.id}`,
              subtitle1:
                item?.stage === 'PO_Received'
                  ? item?.quote?.productName
                  : item?.productName,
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
                      key: 'Cancelled On: ',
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
                      key: 'Cancelled On: ',
                      value: moment(item?.updatedAt)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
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
                    handleDetail(item?.id);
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
          setCancelListData(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = CancelsearchParam.toLowerCase();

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
              subtitle1:
                item?.stage === 'PO_Received'
                  ? item?.quote?.productName
                  : item?.productName,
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
                      key: 'Cancelled On: ',
                      value: moment(item?.updatedAt)
                        .local()
                        .format('D-MMM-YY, HH:mm')
                        .toString(),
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
                    handleDetail(item?.id);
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
          setCancelListData(FilteredData);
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
        getCancelledList();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [CancelsearchParam, RaisedProduct]);

  return (
    <>
      <div>
        <div>
          <div className="row container rfq-container1 p-0 m-0">
            <div className="col-2 pt-5 border-end">
              <RFQFilterComponent
                filterProps={CancelledRFQFilter}
                setFilterProps={SetCancelledRFQFilter}
                status="Cancelled"
                TabType={TabType}
                dateLabel="Cancelled On"
              />
            </div>
            <div
              className={`col-10 ${
                CancelListdata && CancelListdata?.length > 0
                  ? 'vh-100 overflow-scroll'
                  : ''
              } `}
            >
              <Spinner show={loading || SearchLoading}>
                {CancelListdata?.length !== 0 ? (
                  CancelListdata?.map((item: any) => (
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
          {open && <ViewDetailsModal detail={detail} setOpen={setOpen} />}
        </div>
      </div>
      <br />
    </>
  );
};

export default CancelledRFQ;
