'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useLazyQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { usePlaidLink } from 'react-plaid-link';
import toast from 'react-hot-toast';
import moment from 'moment';
// static imports
import backButton from '../../../../assets/Chevron-left.png';
import { formatDate, getFileType } from 'apps/seller/utils/functions';
import { businessAddressProps, businessProps } from './interface';
import { useSocketHook } from 'apps/seller/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/seller/utils/socketData';
import { socket } from 'apps/seller/utils/socket';
import useRfq from '../../rfq/useRfq';
// modals
import IntegrityTracker from 'apps/seller/components/integrityTracker/tracker';
import AddIntegrityTracker from 'apps/seller/components/integrityTracker/trackerAddDetail';
import ConfirmTracker from 'apps/seller/components/integrityTracker/confirmTracker';
import useAcceptedRfqDetail from './useAcceptedRfqDetail';
import PaymentModal from 'apps/seller/components/modal/PayX-Payment-Modal';
import PaymentOptionModal from 'apps/seller/components/modal/PaymentOptionModal';
import SelectBankModal from 'apps/seller/components/modal/SelectBankModal';
import DetailsModal from 'apps/seller/components/modal/DetailsModal';
// api
import {
  GET_ACCEPTED_RFQ_LIST,
  RFQ_BY_QUOTE_ID,
} from '../../../..//graphql/queries/rfq';
import {
  FETCH_PLAID_DETAILS,
  GET_LINK_TOKEN,
} from 'apps/seller/graphql/queries/plaid';
import DirectBankModal from 'apps/seller/components/modal/Direct-bank-Modal ';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_ACCEPTED_RFQ_TRACKER_ORDER_CLICKED, TRACK_ACCEPTED_RFQ_TRACKER_ORDER_DETAILS_VIEW, TRACK_ACCEPTED_RFQ_TRACKER_ORDER_PLACED } from 'apps/seller/constants';

const AcceptedRfqViewQuote = (props: any) => {
  const {
    id,
    router,
    formData,
    // setFormData,
    packages,
    // setPackages,
    showSpinner,
    setShowSpinner,
    fetchProductInfo,
    paymentInputData,
    setPaymentInputData,
    makeTransfer,
    addOrderForTracker,
    storePlaidCreds,
  } = useAcceptedRfqDetail();

  const { payxRefreshToken, SellerDetail, currentSellerID, createPaymentAction } = useRfq();

  // states
  const [businessDetails, setBusinessDetails] = useState<businessProps>();
  const [businessAddress, setBusinessAddress] =
    useState<businessAddressProps>();
  const [rfqDetails, setRfqDetails] = useState<any>();
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [rfqStatus, setRfqStatus] = useState('');
  // states for modals
  const [openTrackerModal, setOpenTrackerModal] = useState<boolean>(false);
  const [openAddTracker, setOpenAddTracker] = useState<boolean>(false);
  const [openConfirmTracker, setOpenConfirmTracker] = useState<boolean>(false);
  const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false);

  // plaid states
  const [openBankListModal, setOpenBankListModal] = useState<boolean>(false);
  const [bankList, setBankList] = useState([]);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [transferLoader, setTranferLoader] = useState(false);
  let toastId: any;

  // payx payment modal
  const [openPayxPaymentModal, setOpenPayxPaymentModal] =
    useState<boolean>(false);
  const [openPaymentOptionModal, setOpenPaymentOptionModal] =
    useState<boolean>(false);

  // DBT states
  const [DirectOpen, setDirectOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);

  // call custom socket connection hook based on type
  useSocketHook({ type: 'payx' });
  
  // api - get RFQ by quote id
  const {
    data: productInfo,
    loading: productInfoLoading,
    refetch: refetchGetProductData,
  } = useQuery(RFQ_BY_QUOTE_ID, {
    variables: {
      rfqId: id,
      status: rfqStatus === 'Open' ? 'OPEN' : 'INVITE',
    },
    skip: !id || !rfqStatus,
    fetchPolicy: 'network-only',
  });

  // api - get accepted RFQ list
  const { data: acceptedRFqList, refetch: refetchAcceptedList } = useQuery(
    GET_ACCEPTED_RFQ_LIST,
    {
      variables: {
        sellerId: currentSeller,
      },
      skip: !currentSeller,
      fetchPolicy: 'network-only',
    }
  );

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
          success: data?.makeTransfer?.success
      });
      if (data?.makeTransfer?.success) {
        toast.success(data?.makeTransfer?.message);
        // refetch accepted list
        refetchAcceptedList();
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
          rfqId: id,
          status: rfqStatus === 'Open' ? 'OPEN' : 'INVITE',
        });
      }
      // call accepted api again
      refetchAcceptedList();

      // close add modal
      setOpenAddTracker(false);

      // on success open continue to pay modal
      setOpenConfirmTracker(true);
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
    // track mixpanel event
    trackMixpanelEvent(TRACK_ACCEPTED_RFQ_TRACKER_ORDER_DETAILS_VIEW);
    
    // if tracker is placed, show tracker details modal
    if (
      item?.trackerData &&
      (item?.trackerData?.isPayed === true ||
        item?.trackerData?.trackerOrderStatus === 'Payment_Initiated')
    ) {
      setOpenViewDetailsModal(true);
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
    if (item?.integrityTracker === false) {
      // open ask add tracker modal
      setOpenTrackerModal(true);
    }
    // integrityTrackerRequired-true -> required from buyer
    else {
      setOpenConfirmTracker(true);
    }
  };

  // set rfqDetails by matching id from accepted list
  const fetchDetails = () => {
    try {
      setShowSpinner(true);
      const res = acceptedRFqList?.getAcceptedRFQList?.data;
      if (res) {
        const matchedItem = res.find((item: any) => item.id === id);
        setRfqStatus(matchedItem?.status);
        setRfqDetails(matchedItem);
        setBusinessDetails(matchedItem?.buyerData);
        setBusinessAddress(matchedItem?.buyerData?.address[0]);
        setShowSpinner(false);
      }
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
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
            receipientId : paymentInputData?.receipientName,
            receipientName: paymentInputData?.receipientName,
            receipientType: paymentInputData?.receipientType,
            image: receiptUrl,
            referenceId: transactionId,
            paymentBy: 'TRACKER'
          },
        },
      });

      // track mixpanel event
      trackMixpanelEvent(TRACK_ACCEPTED_RFQ_TRACKER_ORDER_PLACED, {
        success: data?.createPayment?.success,
      });

      if (data?.createPayment?.success) {
        toast.success(data?.createPayment?.message);
        setDirectOpen(false)
        // refetch accepted list
        refetchGetProductData()
        refetchAcceptedList();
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

  useEffect(() => {
    if (openPayxPaymentModal) {
      // initialize socket listeners
      const cleanup = initializeSocketListeners(
        socket,
        rfqDetails?.id,
        productInfo?.getProductByQuoteID?.data?.trackerData?.trackerCost,
        moment(rfqDetails?.features?.[1]?.value)
          .local()
          .format('YYYY-MM-DD')
          .toString()
      );
      // cleanup listeners on unmount or socket change
      return cleanup;
    }
  }, [socket, openPayxPaymentModal]);

  // update account id in payment input data
  useEffect(() => {
    if (selectedBank) {
      setPaymentInputData({
        ...paymentInputData,
        accountId: selectedBank?.account_id,
      });
    }
  }, [selectedBank]);

  useEffect(() => {
    if (acceptedRFqList) {
      fetchDetails();
    }
  }, [acceptedRFqList]);

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  useEffect(() => {
    if (productInfo) {
      fetchProductInfo(productInfo);
    }
  }, [productInfo]);

  return (
    <section className="">
      <div className="container">
        <Spinner show={productInfoLoading}>
          <div className="row">
            <div className="col-12 col-md-12 col-lg-12">
              <div className="card mt-3">
                <div className="card_header">
                  <div className="profile_header">
                    <div className="d-flex align-items-center">
                      <img
                        src={backButton.src}
                        alt="close"
                        className="cursor-pointer"
                        onClick={() => router.back()}
                      />
                      <h5 className="my-3" id="exampleModalLongTitle">
                        Accepted RFQs
                      </h5>
                    </div>
                  </div>
                  <Spinner show={showSpinner || productInfoLoading}>
                    <form>
                      <div className="row mb-3">
                        <div className="mt-2">
                          <div className="d-flex align-items-center justify-content-between">
                            <h3 className="mb-2 mt-4">RFQ/Product Details</h3>
                            {rfqDetails?.isSampleOrder && (
                              <button
                                className="btn btn-light-secondary mx-4"
                                disabled
                              >
                                Sample Product
                              </button>
                            )}
                            {rfqDetails?.orderStatus === 'OPEN' && (
                              <button
                                type="button"
                                className={`btn-track-order ${
                                  rfqDetails?.trackerData?.isPayed === true ||
                                  rfqDetails?.trackerData
                                    ?.trackerOrderStatus === 'Payment_Initiated'
                                    ? 'btn_green'
                                    : 'btn_red'
                                }`}
                                style={{ marginRight: '10px' }}
                                onClick={() =>
                                  handlePlaceTrackOrder(rfqDetails)
                                }
                              >
                                {rfqDetails?.trackerData?.isPayed === true
                                  ? 'Tracker Order Placed'
                                  : rfqDetails?.trackerData
                                      ?.trackerOrderStatus ===
                                    'Payment_Initiated'
                                  ? 'Tracker Payment Initiated'
                                  : 'Place Tracker Order'}
                              </button>
                            )}
                          </div>

                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5">
                              {/* RFQ ID */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">RFQ ID</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">#{rfqDetails?.id}</p>
                                </div>
                              </div>

                              {/* Quotation ID */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Quotation ID</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {rfqDetails?.quoteId
                                      ? `#${rfqDetails?.quoteId}`
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>

                              {/* Purchase Order ID */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Purchase Order ID</p>
                                </div>

                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {rfqDetails?.sellerPoId
                                      ? `#${rfqDetails?.sellerPoId}`
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>

                              {/* Quote Accepted on */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Quote Accepted on</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {rfqDetails?.updatedAt
                                      ? formatDate(rfqDetails?.updatedAt)
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>

                              {/* Product Name */}
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Product Name</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {' '}
                                    {rfqDetails?.productName
                                      ? rfqDetails?.productName
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>

                              {rfqStatus !== 'Open' && (
                                <>
                                  {/* Category */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Category</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.categoryName ??
                                          productInfo?.getProductByQuoteID?.data
                                            ?.categoryName ??
                                          'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Sub Category */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Sub Category</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {rfqDetails?.subCategoryName ??
                                          productInfo?.getProductByQuoteID?.data
                                            ?.subCategoryName ??
                                          'N/A'}
                                      </p>
                                    </div>
                                  </div>
                                </>
                              )}
                              {rfqStatus === 'Open' && (
                                <>
                                  {/* RFQ Raised Date */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">RFQ Raised Date</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {' '}
                                        {formatDate(rfqDetails?.createdAt)}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Qty for Quote */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Qty for Quote</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.quantity
                                          ? `${rfqDetails?.quantity} ${rfqDetails?.unit}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Integrity Tracker Required */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">
                                        Integrity Tracker Required
                                      </p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {' '}
                                        {rfqDetails?.integrityTracker
                                          ? 'Yes'
                                          : 'No'}
                                      </p>
                                    </div>
                                  </div>
                                </>
                              )}
                            </div>
                            {rfqStatus !== 'Open' && (
                              <>
                                <div className="col-12 col-md-6 col-lg-5">
                                  {/* RFQ Raised Date */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">RFQ Raised Date</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {' '}
                                        {formatDate(rfqDetails?.createdAt)}
                                      </p>
                                    </div>
                                  </div>
                                  {/* Qty for Quote */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Qty for Quote</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.quantity
                                          ? `${rfqDetails?.quantity} ${rfqDetails?.unit}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Estimated Price */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">Estimated Price</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.productUnitPrice &&
                                        rfqDetails?.quantity
                                          ? `$${(
                                              parseFloat(
                                                rfqDetails?.productUnitPrice
                                              ) * parseInt(rfqDetails?.quantity)
                                            ).toFixed(2)}`
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* HSN Code */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">HSN Code</p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-2-a">
                                        {rfqDetails?.HSNCode
                                          ? rfqDetails?.HSNCode
                                          : 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Expected Ready For Pick Up (Days) */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">
                                        Expected Ready For Pick Up (Days)
                                      </p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {' '}
                                        {rfqDetails?.estimateTime || 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Integrity Tracker Required */}
                                  <div className="row">
                                    <div className="col-md-6 col-6">
                                      <p className="tit-8">
                                        Integrity Tracker Required
                                      </p>
                                    </div>
                                    <div className="col-md-6 col-6">
                                      <p className="tit-1">
                                        {' '}
                                        {rfqDetails?.integrityTracker
                                          ? 'Yes'
                                          : 'No'}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                          {productInfo?.getProductByQuoteID?.data
                            ?.additionalNotes ||
                          rfqDetails?.sampleDescription ? (
                            <div className="row">
                              <h5 className="mb-2 mt-4">
                                {rfqDetails?.isSampleOrder
                                  ? 'Customization Details'
                                  : 'Additional Notes by Buyer'}
                              </h5>
                              <div className="col-md-12">
                                <p>
                                  {rfqDetails?.isSampleOrder
                                    ? rfqDetails?.sampleDescription
                                    : productInfo?.getProductByQuoteID?.data
                                        ?.additionalNotes}
                                </p>
                              </div>
                            </div>
                          ) : (
                            ''
                          )}

                          {/* attached */}
                          {rfqDetails?.isSampleOrder &&
                            rfqDetails?.customizationDetails?.length > 0 && (
                              <div className="mb-3 ">
                                <label className="" htmlFor="name">
                                  <span className="tit-1">
                                    <b>Attached</b>
                                  </span>
                                </label>
                                <div className="d-flex gap-2 overflow-auto">
                                  {rfqDetails?.customizationDetails?.map(
                                    (item: any, index: any) => {
                                      const fileType = getFileType(item?.url);
                                      let fileIcon = '';

                                      // Assign appropriate icons based on file type
                                      if (fileType === 'image') {
                                        fileIcon = item.url;
                                      } else if (fileType === 'pdf') {
                                        fileIcon =
                                          'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png';
                                      } else if (fileType === 'doc') {
                                        fileIcon =
                                          'https://cdn-icons-png.flaticon.com/512/3997/3997559.png';
                                      }
                                      return (
                                        <>
                                          <a
                                            key={index}
                                            href={item.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                          >
                                            <img
                                              src={fileIcon}
                                              alt={
                                                fileType === 'image'
                                                  ? 'attached-image'
                                                  : fileType.toUpperCase()
                                              }
                                              height={100}
                                              width={100}
                                            />
                                          </a>
                                        </>
                                      );
                                    }
                                  )}
                                </div>
                              </div>
                            )}
                          <h3 className="mb-2 mt-4">User Details</h3>
                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5">
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Full Name</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.name
                                      ? businessDetails?.name
                                      : businessDetails?.fullName
                                      ? businessDetails?.fullName
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Business Name</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.businessName
                                      ? businessDetails?.businessName
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Joined WorldTradeX</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.createdAt
                                      ? formatDate(
                                          businessDetails?.createdAt,
                                          'YYYY'
                                        )
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="col-12 col-md-6 col-lg-5">
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Business Contact No.</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {' '}
                                    {businessDetails?.phone
                                      ? businessDetails?.phone
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-6 col-6">
                                  <p className="tit-8">Business Type</p>
                                </div>
                                <div className="col-md-6 col-6">
                                  <p className="tit-2-a">
                                    {businessDetails?.businessType
                                      ? businessDetails?.businessType
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                              {/* <div className="row">
                              <div className="col-md-6 col-6">
                                <p className="tit-8">Avg orders/year</p>
                              </div>
                              <div className="col-md-6 col-6">
                                <p className="tit-2-a">25</p>
                              </div>
                            </div> */}
                            </div>
                          </div>
                          <h3 className="mb-2 mt-4">Enter details for Quote</h3>
                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5 mt-3">
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <label className="tit-2-a">
                                    Product Quote Price ($)
                                  </label>
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={parseFloat(
                                      formData?.productQuotePrice
                                    ).toFixed(2)}
                                    disabled
                                  />
                                </div>
                              </div>
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <label className="tit-2-a">
                                    Overall Estimated Invoice amount ($)
                                  </label>
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={parseFloat(
                                      formData?.estimatedInvoiceAmount
                                    ).toFixed(2)}
                                    disabled
                                  />
                                </div>
                              </div>
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <label className="tit-2-a">
                                    Estimated Preparation Time (Days)
                                  </label>
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={formData?.estimatedPreparationTime}
                                    disabled
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          <h5 className="mb-2 mt-4">Pickup Address</h5>
                          <div className="row">
                            <div className="col-12 col-md-6 col-lg-5 mt-3">
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input"
                                    name="description"
                                    value={formData?.addressLine1}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    name="description"
                                    value={formData?.addressLine2}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    value={formData?.city}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    value={formData?.state}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    name="description"
                                    value={formData?.country}
                                    disabled
                                  />
                                  <input
                                    type="text"
                                    id="description"
                                    className="form-control custom-input mt-3"
                                    name="description"
                                    value={formData?.zipCode}
                                    disabled
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                          {packages?.length > 0 ? (
                            // Package dimension/weight
                            <div className="row">
                              <div className="col-12 col-md-12 col-lg-12 mt-3">
                                <div className="row mb-2">
                                  <div className="">
                                    <h5 className="mt-5">
                                      Package dimension/weight
                                    </h5>
                                    {packages?.map((packageItem, index) => (
                                      <>
                                        <div className="row align-items-center mb-3 dimensions_section position-relative">
                                          <div className="col-md-6">
                                            <label
                                              htmlFor="dimension"
                                              className="py-2"
                                            >
                                              Dimension (L x W x H Per Box)
                                            </label>
                                            <div className="d-flex ">
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="length"
                                                  className="me-2"
                                                >
                                                  Length
                                                </label>
                                                <input
                                                  type="text"
                                                  id="length"
                                                  className="form-control "
                                                  placeholder="L"
                                                  value={
                                                    packageItem.dimension.length
                                                  }
                                                  disabled
                                                />
                                              </div>
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="width"
                                                  className="me-2"
                                                >
                                                  Width
                                                </label>
                                                <input
                                                  type="text"
                                                  id="width"
                                                  className="form-control"
                                                  placeholder="W"
                                                  value={
                                                    packageItem.dimension.width
                                                  }
                                                  disabled
                                                />
                                              </div>
                                              <div className="d-flex align-items-center input-group me-1">
                                                <label
                                                  htmlFor="height"
                                                  className="me-2"
                                                >
                                                  Height
                                                </label>
                                                <input
                                                  type="text"
                                                  id="height"
                                                  className="form-control"
                                                  placeholder="H"
                                                  value={
                                                    packageItem.dimension.height
                                                  }
                                                  disabled
                                                />
                                              </div>
                                              <select
                                                className="input-group-text dropdown_small_screen"
                                                id="lengthUnit"
                                                value={
                                                  packageItem.dimension.unit
                                                }
                                                disabled
                                              >
                                                <option
                                                  value=""
                                                  className="text-start"
                                                >
                                                  Select
                                                </option>
                                                <option
                                                  value="cm"
                                                  selected={
                                                    packageItem.dimension
                                                      .unit === 'cm' ||
                                                    packageItem.dimension
                                                      .unit === 'CM'
                                                  }
                                                  className="text-start"
                                                >
                                                  CM
                                                </option>
                                                <option
                                                  value="in"
                                                  selected={
                                                    packageItem.dimension
                                                      .unit === 'INCH' ||
                                                    packageItem.dimension
                                                      .unit === 'in'
                                                  }
                                                  className="text-start"
                                                >
                                                  IN
                                                </option>
                                              </select>
                                            </div>
                                          </div>
                                          <div className="col-md-5 d-flex justify-items-evenly">
                                            <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                                              <label
                                                htmlFor="weight-div"
                                                className="py-2"
                                              >
                                                Weight (Per Box)
                                              </label>
                                              <div
                                                id="weight-div"
                                                className="d-flex flex-row"
                                              >
                                                <input
                                                  type="text"
                                                  id="weight"
                                                  className="form-control me-2 w-50"
                                                  placeholder=""
                                                  value={
                                                    packageItem.weight.noOfboxes
                                                  }
                                                  disabled
                                                />
                                                <select
                                                  className="input-group-text dropdown_small_screen"
                                                  id="weightUnit"
                                                  // value={"KG"  ? packageItem.weight.unit : "LBS"}

                                                  value={
                                                    packageItem?.weight?.unit
                                                  }
                                                  disabled
                                                >
                                                  <option
                                                    value=""
                                                    className="text-start"
                                                  >
                                                    Select
                                                  </option>
                                                  <option
                                                    value="kg"
                                                    className="text-start"
                                                    selected={
                                                      'KG' ===
                                                      packageItem.weight.unit
                                                    }
                                                    // selected={"KG" === packageItem?.weight?.unit}
                                                  >
                                                    KG
                                                  </option>
                                                  <option
                                                    value="lbs"
                                                    className="text-start"
                                                    selected={
                                                      packageItem?.weight
                                                        ?.unit === 'GM' ||
                                                      packageItem?.weight
                                                        ?.unit === 'lbs'
                                                    }
                                                  >
                                                    LBS
                                                  </option>
                                                </select>
                                              </div>
                                            </div>
                                            <div className="col-lg-6">
                                              <label
                                                htmlFor="boxes"
                                                className="py-2"
                                              >
                                                # of Boxes
                                              </label>
                                              <input
                                                type="number"
                                                id="boxes"
                                                className="form-control"
                                                value={
                                                  packageItem.numberOfBoxes
                                                }
                                                disabled
                                              />
                                            </div>
                                          </div>
                                          {/* Put delete and other icon here...  */}
                                          {/* This one is for smaller devices... */}

                                          {/* This one is for bigger screens... */}
                                        </div>
                                      </>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            ''
                          )}

                          {/* Tracker Requirements */}
                          <div className="d-flex flex-column">
                            <div>
                              <h5 className="mt-5">Tracker Requirement</h5>
                            </div>
                            <div className="d-flex justify-content-between">
                              {/* No of Pallets */}
                              <div className="d-flex align-items-center overflow_break_word me-1">
                                <label htmlFor="noOfPallets" className="me-1">
                                  No of Pallets
                                </label>
                                <input
                                  type="number"
                                  id="noOfPallets"
                                  className="form-control rounded-2 mw_120px"
                                  placeholder=""
                                  min={1}
                                  step={1}
                                  value={formData?.noOfPallets}
                                  disabled
                                />
                              </div>
                              {/* Boxes/Pallet */}
                              <div className="d-flex align-items-center overflow_break_word me-1">
                                <label
                                  htmlFor="BoxesPerPallet"
                                  className="me-1"
                                >
                                  Boxes/Pallet
                                </label>
                                <input
                                  type="number"
                                  id="BoxesPerPallet"
                                  className="form-control rounded-2 mw_120px"
                                  min={1}
                                  step={1}
                                  value={formData?.BoxesPerPallet}
                                  disabled
                                />
                              </div>
                              {/* Tracker/Pallet */}
                              <div className="d-flex align-items-center overflow_break_word me-1">
                                <label
                                  htmlFor="TrackerPerPallet"
                                  className="me-1"
                                >
                                  Tracker/Pallet
                                </label>
                                <input
                                  type="number"
                                  id="TrackerPerPallet"
                                  className="form-control rounded-2 mw_120px"
                                  min={1}
                                  step={1}
                                  value={formData?.TrackerPerPallet}
                                  disabled
                                />
                              </div>
                              {/* Trackers Required */}
                              <div className="d-flex align-items-center overflow_break_word me-1">
                                <label
                                  htmlFor="TrackersRequired"
                                  className="me-1"
                                >
                                  Trackers Required
                                </label>
                                <input
                                  type="number"
                                  id="TrackersRequired"
                                  className="form-control rounded-2 mw_120px"
                                  min={1}
                                  step={1}
                                  value={formData?.TrackersRequired}
                                  disabled
                                />
                              </div>

                              {/* Total Cost $ ={' '}  */}
                              <div className="d-flex align-items-center input=group ">
                                <div>
                                  Total Cost $ ={' '}
                                  {formData?.trackerCost
                                    ? parseFloat(formData?.trackerCost).toFixed(
                                        2
                                      )
                                    : '0.00'}
                                </div>
                              </div>
                            </div>
                          </div>

                          {formData?.additionalNotes ? (
                            <div className="row">
                              <h5 className="mb-2 mt-4">Additional Notes</h5>
                              <div className="col-md-12">
                                <div className="notes_descp">
                                  <p className="tit-2-a">
                                    {formData?.additionalNotes}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            ''
                          )}

                          <div className="row">
                            <h5 className="mb-2 mt-4">
                              {' '}
                              Further Negotiation Possible
                            </h5>
                            <div className="col-12">
                              <div className="col-md-3 mt-3">
                                <label>
                                  <input
                                    type="radio"
                                    value="Yes"
                                    checked={
                                      formData.furtherNegotiationPossible ===
                                      'Yes'
                                    }
                                    className="mx-1"
                                    disabled
                                  />
                                  Yes
                                </label>
                                <label className="ms-10">
                                  <input
                                    type="radio"
                                    value="No"
                                    checked={
                                      formData.furtherNegotiationPossible ===
                                      'No'
                                    }
                                    className="mx-1"
                                    disabled
                                  />
                                  No
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </form>
                  </Spinner>
                </div>
              </div>
            </div>
          </div>
        </Spinner>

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
            productInfo={productInfo?.getProductByQuoteID?.data}
            handleAddOrderForTracker={handleAddOrderForTracker}
          />
        )}

        {/* modal to confirm & pay for tracker */}
        {openConfirmTracker && (
          <ConfirmTracker
            onClose={() => setOpenConfirmTracker(false)}
            setOpenTracker={setOpenConfirmTracker}
            productInfo={productInfo?.getProductByQuoteID?.data}
            rfqDetails={rfqDetails}
            // handleConfirmPay={() => setOpenBankListModal(true)}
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
          <PaymentModal onClose={() => setOpenPayxPaymentModal(false)} />
        )}

        {/* choose payment option - payx / plaid */}
        {openPaymentOptionModal && (
          <PaymentOptionModal
            title="Payment Options"
            subtitle="Choose Your Payment Options"
            btnName1="Plaid"
            btnName2="PayX"
            btnName3="Cancel"
            btnName4="Direct Transfer"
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
    </section>
  );
};

export default AcceptedRfqViewQuote;
