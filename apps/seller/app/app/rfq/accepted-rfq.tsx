'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { usePlaidLink } from 'react-plaid-link';
import { formatUnit } from '@wtx/helper';
import toast from 'react-hot-toast';
// api
import {
  GET_ONGOING_ACCEPRED_QUOTE_DETAIL,
  RFQ_BY_QUOTE_ID,
} from '../../../graphql/queries/rfq';
import {
  MAKE_PAYMENT,
  STORE_PLAID_CREDS,
} from 'apps/seller/graphql/mutation/plaid';
import {
  FETCH_PLAID_DETAILS,
  GET_LINK_TOKEN,
} from 'apps/seller/graphql/queries/plaid';
import { ADD_ORDER_FOR_TRACKER } from 'apps/seller/graphql/mutation/rfq';
import moment from 'moment';
// components
import { formatDate } from 'apps/seller/utils/functions';
import RFQCard from '../../../components/cards/rfq-card';
import { useSocketHook } from 'apps/seller/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/seller/utils/socketData';
import { socket } from 'apps/seller/utils/socket';
import useRfq from './useRfq';
import {
  TRACK_ACCEPTED_RFQ_TRACKER_ORDER_CLICKED,
  TRACK_ACCEPTED_RFQ_TRACKER_ORDER_DETAILS_VIEW,
  TRACK_ACCEPTED_RFQ_TRACKER_ORDER_PLACED,
  TRACK_RFQ_ACCEPTED_TAB_VIEW,
} from 'apps/seller/constants';
import { buildPayxExtraBody, trackMixpanelEvent } from 'apps/seller/utils';
// modals
import IntegrityTracker from 'apps/seller/components/integrityTracker/tracker';
import AddIntegrityTracker from 'apps/seller/components/integrityTracker/trackerAddDetail';
import ConfirmTracker from 'apps/seller/components/integrityTracker/confirmTracker';
import DetailsModal from 'apps/seller/components/modal/DetailsModal';
import SelectBankModal from 'apps/seller/components/modal/SelectBankModal';
import PaymentModal from 'apps/seller/components/modal/PayX-Payment-Modal';
import PaymentOptionModal from 'apps/seller/components/modal/PaymentOptionModal';
import DirectBankModal from 'apps/seller/components/modal/Direct-bank-Modal ';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import { fetchSellerRFQs } from 'apps/seller/utils/elasticsearch';
import { useDebounce } from 'apps/seller/hooks/useDebounce';
import Cookies from 'js-cookie';
const PAGE_SIZE = 5;
const AcceptedRfq = (props: any) => {
  const router = useRouter();
  const {
    payxRefreshToken,
    SellerDetail,
    currentSellerID,
    createPaymentAction,
  } = useRfq();
  const { Acceptedfilter, acceptedsearchParam } = props;
  const [openTrackerModal, setOpenTrackerModal] = useState<boolean>(false);
  const [openAddTracker, setOpenAddTracker] = useState<boolean>(false);
  const [openConfirmTracker, setOpenConfirmTracker] = useState<boolean>(false);
  const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false);
  const [productInfo, setProductInfo] = useState<any>({});
  const [rfqDetails, setRfqDetails] = useState<any>({});

  const [isLoading, setIsLoading] = useState(true);
  const [rfqList, setRfqList] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
     const [sendamount,setsendamount]=useState('');
  const [platformfeeamount,setplatformamount]=useState('')
  // payx payment modal
  const [openPayxPaymentModal, setOpenPayxPaymentModal] =
    useState<boolean>(false);
  const [openPaymentOptionModal, setOpenPaymentOptionModal] =
    useState<boolean>(false);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);

  // plaid states
  const [openBankListModal, setOpenBankListModal] = useState<boolean>(false);
  const [bankList, setBankList] = useState([]);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [transferLoader, setTranferLoader] = useState(false);
    const [payxResponse,setPayxResponse]=useState<any>([])
  let toastId: any;
   const PaXUserId = () => {
    const PayxId = Cookies.get('payxAccountId') || '';
    
    return PayxId;
  };
  // api to get accepted RFQ list

  // data from api

  // get product data by quote once clicked on place tracker button
  const [
    getProductData,
    {
      data: productData,
      loading: productDataLoading,
      refetch: refetchGetProductData,
    },
  ] = useLazyQuery(GET_ONGOING_ACCEPRED_QUOTE_DETAIL);

  // api - tracker payment
  const [makeTransfer] = useMutation(MAKE_PAYMENT, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // api - add tracker data for tracker
  const [addOrderForTracker] = useMutation(ADD_ORDER_FOR_TRACKER);

  // call custom socket connection hook based on type
  useSocketHook({ type: 'payx' });

  // store plaid creds
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // fetch plaid details
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_PLAID_DETAILS, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
    fetchPolicy: 'network-only',
  });

  // get link token
  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'SELLER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // state to manage payment input
  const [paymentInputData, setPaymentInputData] = useState({
    accountId: '',
    amount: '',
    receipientName: 'WTX', // do not send in payx
    receipientEmail: 'vani@yopmail.com', // do not send in payx
    receipientType: 'ADMIN', // do not send in payx
    quoteId: '',
    orderId: '',
    paymentType: 'TRACKER',
  });

  // Plaid logic starts here
  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'SELLER',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
          setOpenBankListModal(true);
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
      } catch (err: any) {
        console.log(err.message);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setOpenBankListModal(true);
    },
  };

  // plaid config
  const { open: openPlaid, ready } = usePlaidLink(config);

  // set token data
  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  // set bank list data
  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);
  const debouncedSearchTerm = useDebounce(acceptedsearchParam, 1000); // 1s delay
  const shouldClause = useMemo(() => {
    if (!debouncedSearchTerm) return [];

    return [
      {
        query_string: {
          query: `*${debouncedSearchTerm}*`,
          fields: ['productName', 'sellerPoId'],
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
    trackMixpanelEvent(TRACK_RFQ_ACCEPTED_TAB_VIEW);
  }, [debouncedSearchTerm, Acceptedfilter]);

  const fetchOngoingRFQs = async (id: string, page: number) => {
    setIsLoading(true);
    const from = (page - 1) * PAGE_SIZE;

    const query = {
      query: {
        bool: {
          must: [
            {
              term: {
                status: 'Accepted',
              },
            },
            {
              term: {
                'acceptedQuote.sellerId': id,
              },
            },

            {
              range: {
                updatedAt: {
                  gte: Acceptedfilter?.postedOn?.startDate,
                  lte: Acceptedfilter?.postedOn?.endDate,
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
            order: Acceptedfilter?.sortBy,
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
      id: `${item?.id}`,
      title: 'PO ID:',
      image: !item?.openRFQ
        ? `${item?.productImage}`
        : item?.attachments?.[0]?.url
        ? item?.attachments?.[0]?.url
        : 'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png',
      title_value: `${item?.sellerPoId}`,
      btn_value: item?.openRFQ ? 'Open' : 'Invited',
      subtitle1: `${item?.productName}`,
      subtitle4: 'Product Type ',
      subtitle4_value: item?.isFutureHarvest?'Future Lsiting':"Current Listing",
         subtitle2: 'Quantity Ordered: ',
      subtitle2_value: `${item?.quantity} ${formatUnit(item?.unit)}`,
      subtitle3: 'Amount:',
      subtitle3_value: `${
        item?.productUnitPrice
          ? ` $${(item?.productUnitPrice * item?.quantity)?.toFixed(2)}`
          : ' N/A'
      }`,
      isSampleOrder: item?.isSampleOrder,
      buyerId: item?.buyerId,
      buyerName: item?.buyerName,
      buyerImage: item?.buyerData?.image,
      trackerData: item?.acceptedQuote?.quoteDetails?.trackerData,
      orderStatus: item?.orderStatus,
      integrityTrackerRequired: item?.integrityTracker === true ? true : false,
      sellerPoId: item?.sellerPoId,
      quoteId: item?.quoteId,
      farmLocation: item?.farmLocation,
      items: !item?.openRFQ
        ? [
            {
              key: 'RFQ Posted By: ',
              value: `${
                item.buyerData?.name
                  ? item.buyerData?.name
                  : item?.buyerName
                  ? item?.buyerName
                  : 'N/A'
              }`,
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
              value: `${
                item.buyerData?.name
                  ? item.buyerData?.name
                  : item?.buyerName
                  ? item?.buyerName
                  : 'N/A'
              }`,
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
              value: `${
                item?.createdAt
                  ? formatDate(item.createdAt, 'D-MMM-YY, HH:mm')
                  : 'N/A'
              }`,
            },
            {
              key: 'RFQ Accepted On',
              value: `${
                item?.updatedAt
                  ? formatDate(item.updatedAt, 'D-MMM-YY, HH:mm')
                  : 'N/A'
              }`,
            },
          ]
        : [
            {
              key: 'RFQ Posted On',
              value: `${
                item?.createdAt
                  ? formatDate(item.createdAt, 'D-MMM-YY, HH:mm')
                  : 'N/A'
              }`,
            },
            {
              key: 'RFQ Accepted On',
              value: `${
                item?.updatedAt
                  ? formatDate(item.updatedAt, 'D-MMM-YY, HH:mm')
                  : 'N/A'
              }`,
            },
          ],
    }));

  // map updated list

  // get updated list
  // function to handle plaid payment
  const handlePlaidPayment = async () => {
    toastId = toast.loading('Payment in progress...');
    setTranferLoader(true);
    try {
      const { data } = await makeTransfer({
        variables: {
          input: paymentInputData,
          userType: 'SELLER',
        },
      });
      // track mixpanel event
      trackMixpanelEvent(TRACK_ACCEPTED_RFQ_TRACKER_ORDER_PLACED, {
        success: data?.makeTransfer?.success,
      });
      if (data?.makeTransfer?.success) {
        toast.success(data?.makeTransfer?.message);
        // refetch accepted list
        fetchOngoingRFQs(userId, 1);
      } else {
        toast.error(data?.makeTransfer?.message);
      }
      toast.dismiss(toastId);
      setTranferLoader(false);
    } catch (err: any) {
      console.log(err?.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };

  // handle add Order For Tracker
  const handleAddOrderForTracker = async (values: any) => {
    setPaymentInputData({
      ...paymentInputData,
      amount: parseFloat(values?.trackerCost).toFixed(2),
    });

    // api call - add tracker details in order
    const { data } = await addOrderForTracker({
      variables: {
        poId: rfqDetails?.sellerPoId,
        input: {
          pallets: parseFloat(values?.noOfPallets),
          boxesPerPallet: parseFloat(values?.BoxesPerPallet),
          trackerPerPallet: parseFloat(values?.TrackerPerPallet),
          trackerRequired: parseFloat(values?.TrackersRequired),
          trackerCost: parseFloat(values?.trackerCost),
        },
      },
    });

    // also update payment state
    if (data?.addOrderForTracker?.success) {
      toast.success(data?.addOrderForTracker?.message);

      // call api - to refetch product data
      if (rfqDetails?.id && rfqDetails?.btn_value) {
        refetchGetProductData({
          rfqId: rfqDetails?.id,
          status: rfqDetails?.btn_value === 'Open' ? 'OPEN' : 'INVITE',
        });
      }
      // call accepted api again
      fetchOngoingRFQs(userId, 1);

      // close add modal
      setOpenAddTracker(false);

      // on success open continue to pay modal
      setOpenConfirmTracker(true);
    }
    else
    {
      toast.error(data?.addOrderForTracker?.message)
    }
  };

  // function to check if seller has already added data when tracker is false
  const handleAddIntegrity = () => {
    if (rfqDetails) {
      // check if seller has added tracker data
      if (rfqDetails?.trackerData) {
        // open continue to pay modal
        setOpenConfirmTracker(true);
        setPaymentInputData({
          ...paymentInputData,
          amount: parseFloat(rfqDetails?.trackerData?.trackerCost).toFixed(2),
          quoteId: rfqDetails?.quoteId,
          orderId: rfqDetails?.sellerPoId,
        });
      } else {
        // open add tracker modal
        setOpenAddTracker(true);
      }
    }
  };

  // function to handle place tracker order button
  const handlePlaceTrackOrder = async (item: any) => {
    setRfqDetails(item);
    // call api - to get product data
    if (item?.id && item?.btn_value) {
      await getProductData({
        variables: {
          rfqId: item?.id,
          status: item?.btn_value === 'Open' ? 'OPEN' : 'INVITE',
        },
      });
    }

    // if tracker is placed, show tracker details modal
    if (
      item?.trackerData &&
      (item?.trackerData?.isPayed === true ||
        item?.trackerData?.trackerOrderStatus === 'Payment_Initiated' ||
        item?.trackerData?.trackerOrderStatus === 'Payment_initiated')
    ) {
      setOpenViewDetailsModal(true);

      // track mixpanel event
      trackMixpanelEvent(TRACK_ACCEPTED_RFQ_TRACKER_ORDER_DETAILS_VIEW);

      return;
    }

    // track mixpanel event
    trackMixpanelEvent(TRACK_ACCEPTED_RFQ_TRACKER_ORDER_CLICKED);

    setPaymentInputData({
      ...paymentInputData,
      amount: parseFloat(item?.trackerData?.trackerCost).toFixed(2),
      quoteId: item?.quoteId,
      orderId: item?.sellerPoId,
    });

    // if tracker not required from buyer
    if (item?.integrityTrackerRequired === false) {
      // open ask add tracker modal
      setOpenTrackerModal(true);
    }
    // integrityTrackerRequired-true -> required from buyer
    else {
      setOpenConfirmTracker(true);
    }
  };

  // function to handle DBT
  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);

    try {
      const { data } = await createPaymentAction({
        variables: {
          input: {
            accountId: currentSellerID,
            amount: paymentInputData?.amount,
            quoteId: paymentInputData?.quoteId,
            orderId: paymentInputData?.orderId,
            receipientEmail: paymentInputData?.receipientEmail,
            receipientId: paymentInputData?.receipientName,
            receipientName: paymentInputData?.receipientName,
            receipientType: paymentInputData?.receipientType,
            image: receiptUrl,
            referenceId: transactionId,
            paymentBy: 'TRACKER',
          },
        },
      });

      // track mixpanel event
      trackMixpanelEvent(TRACK_ACCEPTED_RFQ_TRACKER_ORDER_PLACED, {
        success: data?.createPayment?.success,
      });

      if (data?.createPayment?.success) {
        toast.success(data?.createPayment?.message);
        setDirectOpen(false);
        // refetch accepted list
        fetchOngoingRFQs(userId, 1);
        toast.dismiss(toastId);
        setTranferLoader(false);
      } else {
        toast.error(data?.createPayment?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
    const PayxExtraBody = buildPayxExtraBody(
    PaXUserId(),
      "ad3e07ce-c502-40fd-bce2-842616837ac9",
             "WTX ADMIN",
             'ADMIN',
               'TRACKER',
               "SELLER",
              currentSellerID,
               sendamount,
               paymentInputData?.amount,
              platformfeeamount,
             );
  useEffect(() => {
    if (openPayxPaymentModal) {
      // initialize socket listeners
      const cleanup = initializeSocketListeners(
        socket,
        paymentInputData?.orderId,
        paymentInputData?.quoteId,
            parseFloat(productInfo?.trackerData?.trackerCost).toFixed(2).toString(),
        moment(rfqDetails?.features?.[1]?.value)
          .local()
          .format('YYYY-MM-DD')
          .toString(),
            PayxExtraBody,
          setPayxResponse
      );
      // cleanup listeners on unmount or socket change
      return cleanup;
    }
  }, [socket, openPayxPaymentModal]);

  // set productInfo & update amount in payment input data
  useEffect(() => {
    if (productData) {
      // Set product data once data is fetched
      setProductInfo(productData?.getProductByQuoteID?.data);
    }
  }, [productData]);

  // update account id in payment input data
  useEffect(() => {
    if (selectedBank) {
      setPaymentInputData({
        ...paymentInputData,
        accountId: selectedBank?.account_id,
      });
    }
  }, [selectedBank]);

  // update array of list on change of filter or search

  useEffect(() => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_RFQ_ACCEPTED_TAB_VIEW);
  }, []);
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
            {rfqList?.map((item: any, index: number) => (
              <RFQCard
                data={item}
                type="accepted-rfq"
                key={item}
                index={index}
                handlePlaceTrackOrder={() => handlePlaceTrackOrder(item)}
                onSendQuote={() =>
                  (window.location.href = `/app/accepted-rfq-view-quote/${item.id}?type=${item?.btn_value}`)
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

        {/* confirmation modal to add tracker or not */}
        {openTrackerModal && (
          <IntegrityTracker
            onClose={() => setOpenTrackerModal(false)}
            handleAddIntegrity={handleAddIntegrity}
          />
        )}

        {/* modal to add tracker details */}
        {openAddTracker && (
          <AddIntegrityTracker
            onClose={() => setOpenAddTracker(false)}
            setOpenTracker={setOpenConfirmTracker}
            productInfo={productInfo}
            rfqDetailsID={rfqDetails?.sellerPoId}
            handleAddOrderForTracker={handleAddOrderForTracker}
          />
        )}

        {/* modal to confirm & pay for tracker */}
        {openConfirmTracker && (
          <ConfirmTracker
            onClose={() => setOpenConfirmTracker(false)}
            setOpenTracker={setOpenConfirmTracker}
            productInfo={productInfo}
            rfqDetails={rfqDetails}
            handleConfirmPay={() => setOpenPaymentOptionModal(true)}
          />
        )}

        {/* select bank */}
        {openBankListModal && (
          <SelectBankModal
            title="Select Bank"
            banks={bankList}
            loading={bankLoader}
            addBank={() => {
              setOpenBankListModal(false);
              setExistingModal(true);
              ready && fetchToken.length && openPlaid();
            }}
            onClose={() => {
              setOpenBankListModal(false);
              setExistingModal(false);
            }}
            successHandler={() => {
              refetchBankList();
              setOpenBankListModal(false);
            }}
            selectedBank={selectedBank}
            setSelectedBank={setSelectedBank}
            handlePlaidPayment={handlePlaidPayment}
          />
        )}

        {/* details of tracker order - shows when tracker is placed */}
        {openViewDetailsModal && (
          <DetailsModal
            title="Tracker Order Details"
            onClose={() => setOpenViewDetailsModal(false)}
            OrderData={rfqDetails}
          />
        )}

        {/* payx payment modal */}
        {openPayxPaymentModal && (
          <PaymentModal
            payxResponse={payxResponse}
           onClose={() => setOpenPayxPaymentModal(false)}
            acceptOrder={() =>   fetchOngoingRFQs(userId, 1)}
           />
        )}

        {/* choose payment option - payx / plaid */}
        {openPaymentOptionModal && (
          <PaymentOptionModal
            // title="Payment Options"
            // subtitle="Choose Your Payment Options"
            // btnName1="Plaid"
            // btnName2="PayX"
            // btnName3="Cancel"
            // btnName4="Direct Transfer"
             setsendamount={setsendamount}
  setplatformamount={setplatformamount}
            ordertype="rfq"
            orderAmount={paymentInputData?.amount}
            TrackerNumber={rfqDetails?.trackerData?.trackerRequired}
            integrityTracker={true}
            onClose={() => {
              setOpenPaymentOptionModal(false);
            }}
            successHandler={() => {
              setOpenBankListModal(true);
              setOpenPaymentOptionModal(false);
            }}
            PayxSuccessHandler={() => {
              if (payxRefreshToken) {
                setOpenPaymentOptionModal(false);
                setOpenPayxPaymentModal(true);
              } else {
                toast.error('Please link your PayX account');
              }
            }}
            DirectBankSuccessHandler={() => {
              setOpenPaymentOptionModal(false);
              setDirectOpen(true);
              setAcceptOpen(false);
            }}
          />
        )}

        {DirectOpen && (
          <DirectBankModal
            onClose={() => {
              setDirectOpen(false);
              setOpenPaymentOptionModal(false);
            }}
            SellerDetail={SellerDetail?.getSellerDetailsById?.data}
            onSubmit={makeDirectTransferApiCall}
          />
        )}
      </div>
    </div>
  );
};

export default AcceptedRfq;
