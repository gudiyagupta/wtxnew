'use client';
// third-party
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { toast } from 'react-hot-toast';
// custom
import useRfq from './useRfq';
import { Spinner } from '@wtx/shared/ui';
import RFQCard from '../../../components/cards/rfq-card-1';
import ConfirmationModal from '../../../components/modal/confirmation-modal';
import CancelOpenRfq from '../../../components/modal/cancel-rfq-modal';
import { formatDecimalPrice } from './accepted-action-needed';
import RFQFilterComponent from './RFQFilterComponent';
// api
import { BUYER_GET_RFQ_LIST } from '../../../graphql/queries';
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
  const { getCreatedFor } = useRfq();

  const [RiasedListData, setRaisedListData] = useState([]);
  const [open, setOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [SearchLoading, setsearchloading] = useState<boolean>(false);
  const [rfqType, setRfqType] = useState<any>({});
  const { RiasedsearchParam, TabType } = props;

  // RFQ filter options
  const [raisedRFQFilter, setRaisedRFQFilter] = useState<any>({
    sort: 'NEW_TO_OLD',
    status: 'Raised',
    createdFor: getCreatedFor(TabType),
  });

  const currentDate = new Date();

  // API - raised RFQ list
  const {
    loading,
    data: RaisedData,
    refetch,
  } = useQuery(BUYER_GET_RFQ_LIST, {
    variables: {
      input: raisedRFQFilter,
    },
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    refetch();
  }, [TabType, raisedRFQFilter]);

  const RaisedProduct = RaisedData?.searchRFQ?.items;
  const getRaisedList = () => {
    setsearchloading(true);
    try {
      if (RaisedProduct) {
        if (RiasedsearchParam === '') {
          const list = RaisedProduct?.map((item: any) => {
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

              actions: item?.openRFQ
                ? [
                    {
                      type: 'outlined',
                      name: 'Cancel RFQ',
                      handler: () => {
                        setCancelOpen(true);
                        setRfqType({
                          id: item?.id,
                          type: item?.openRFQ ? 'Open' : 'Invited',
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
                          rfqType: item?.openRFQ ? 'Open' : 'Invited',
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
                          rfqType: item?.openRFQ ? 'Open' : 'Invited',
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
                            type: item?.openRFQ ? 'Open' : 'Invited',
                          });
                        } else {
                          TabType === 'Seller'
                            ? (window.location.href = `/app/rfq/raise-again/${
                                item?.id
                              }/${item?.openRFQ ? 'Open' : 'Invited'}`)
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
                            rfqType: item?.openRFQ ? 'Open' : 'Invited',
                          }
                        );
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
          setsearchloading(false);
          setRaisedListData(list);
        } else {
          const filtered = RaisedProduct?.filter((product: any) => {
            const searchTerm = RiasedsearchParam.toLowerCase();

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

              actions: item?.openRFQ
                ? [
                    {
                      type: 'outlined',
                      name: 'Cancel RFQ',
                      handler: () => {
                        setCancelOpen(true);
                        setRfqType({
                          id: item?.id,
                          type: item?.openRFQ ? 'Open' : 'Invited',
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
                          rfqType: item?.openRFQ ? 'Open' : 'Invited',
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
                          rfqType: item?.openRFQ ? 'Open' : 'Invited',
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
                            type: item?.openRFQ ? 'Open' : 'Invited',
                          });
                        } else {
                          TabType === 'Seller'
                            ? (window.location.href = `/app/rfq/raise-again/${
                                item?.id
                              }/${item?.openRFQ ? 'Open' : 'Invited'}`)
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
                            rfqType: item?.openRFQ ? 'Open' : 'Invited',
                          }
                        );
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
          setsearchloading(false);
          setRaisedListData(FilteredData);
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
  }, [RiasedsearchParam, RaisedProduct]);

  return (
    <>
      <div>
        <div className="row container rfq-container1 p-0 m-0">
          <div className="col-2 pt-5 border-end">
            <RFQFilterComponent
              filterProps={raisedRFQFilter}
              setFilterProps={setRaisedRFQFilter}
              showType={TabType === 'Seller'}
              showStatus
              status="Raised"
              TabType={TabType}
            />
          </div>
          <div
            className={`col-10 ${
              RiasedListData && RiasedListData?.length > 0
                ? 'vh-100 overflow-scroll'
                : ''
            } `}
          >
            <Spinner show={loading || SearchLoading}>
              <div className="h-100">
                {RiasedListData?.length !== 0 ? (
                  RiasedListData?.map((item: any) => (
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
              </div>
            </Spinner>
          </div>
        </div>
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
        {cancelOpen && (
          <CancelOpenRfq
            rfqId={rfqType?.id}
            refetch={refetch}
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
