'use client';
import { useQuery, useMutation } from '@apollo/client';
import { Formik } from 'formik';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import { toast } from 'react-hot-toast';
import { usePlaidLink } from 'react-plaid-link';

import {
  GET_ONGOING_RFQ_DETAIL,
  GET_LINK_TOKEN,
  FETCH_BANK_LIST,
} from '../../../../../../../graphql/queries';
import CancelOpenRfq from '../../../../../../../components/modal/cancel-rfq-modal';
import Request from '../../../../../../../components/modal/change-request-modal';
import BankListModal from '../../../../../../../components/modal/select-bank';
import ConfirmationModal from '../../../../../../../components/modal/confirmation-modal';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import {
  ACCEPT_RFQ,
  STORE_PLAID_CREDENTIALS,
  MAKE_TRANSFER,
  MARK_UNREAD,
  MARK_READ,
} from '../../../../../../.././graphql/mutation';
import MovingCard from 'apps/buyer/app/(todo)/nft-minting/page';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  initializeSocketListeners,
  PayxSocketListeners,
} from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST,
  BUYER_RFQ_SELLER_ONGOING_MARKUNREAD,
  BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT,
  BUYER_RFQ_SELLER_ONGOING_QUOTEREJECT,
  BUYER_RFQSELLER_ONGOING_QUOTE_ACCEPTED,
} from 'apps/buyer/constants/mix_panel_constant';
import { buildPayxExtraBody, formatDecimalPrice, getFileType } from 'apps/buyer/utils/functions';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import Cookies from 'js-cookie';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const pathName = usePathname();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [bankListOpen, setBankListOpen] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [amount, setamount] = useState('');
  const [apiSuccess, setApiSuccess] = useState(false);
  const [bankList, setBankList] = useState([]);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [transferLoader, setTranferLoader] = useState(false);
  const [isComponentVisible, setIsComponentVisible] = useState(false);
  const [PoIDData, setPoIdData] = useState('');
  const [isCardMove, setCardMove] = useState(true);
  const [showNFTCard, setShowNFTCard] = useState(false);
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  let toastId: any;
  const [countdown, setCountdown] = useState(0);
  const [showRedirectButton, setShowRedirectButton] = useState(false);
  const [sendamount,setsendamount]=useState('');
  const [platformfeeamount,setplatformamount]=useState('')
  const [payxResponse,setPayxResponse]=useState<any>([])
  const RfqId: any = params?.id;
  const [acceptRFQ] = useMutation(ACCEPT_RFQ);
  const [markQuoteUnread] = useMutation(MARK_UNREAD);
  const [markQuoteRead] = useMutation(MARK_READ);
  useSocketHook(pathName);
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
    const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';
    
    return PayxId;
  };
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const [makeTransfer] = useMutation(MAKE_TRANSFER, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const { loading: dataLoader, data } = useQuery(GET_ONGOING_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: RfqId,
        rfqType: 'Invited',
      },
    },
    skip: !RfqId,
  });
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  const OngoingInviteDetail = data?.getRFQDetails?.data;
  const QuoteDetail = data?.getRFQDetails?.data?.quote;

  // Plaid logic starts here

  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        toastId = toast.loading('Linking bank account...');
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'BUYER',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
          setBankListOpen(true);
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
        toast.dismiss(toastId);
      } catch (err: any) {
        console.log(err.message);
        toast.dismiss(toastId);
      }
    },
    onExit: (error: any, metadata: any) => {
      existingModal && setBankListOpen(true);
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);
 const handleBankCheck=()=>{
if(!OngoingInviteDetail?.sellerBankAccountAdded){
  toast.error('This user is currently not accepting payment via Direct Bank Transfer.')
}
  else if (
    !OngoingInviteDetail?.sellerPlaidAccountAdded
  )
{
 toast.error('This user is currently not accepting payment via PayX.')
}

      
}
  const makeTransferApiCall = async () => {
    if (selectedBank?.balances?.available < QuoteDetail?.overallPrice) {
      toast.error('Insufficient Funds!');
      return;
    }
    toastId = toast.loading('Payment Initiated');
    setIsComponentVisible(true);
    setTranferLoader(true);

    if (!QuoteDetail?.overallPrice) {
      toast.error('Quote details not found');
      setTranferLoader(false);
      setIsComponentVisible(false);
      return;
    }
    try {
      const { data } = await makeTransfer({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            amount: QuoteDetail?.trackerData?.trackerCost
              ? (
                  parseFloat(QuoteDetail?.trackerData?.trackerCost) +
                  parseFloat(QuoteDetail?.overallPrice)
                ).toFixed(2)
              : parseFloat(QuoteDetail?.overallPrice).toFixed(2),
            receipientEmail: 'vani@yopmail.com', // need to change from admin plaid crdential
            receipientId: QuoteDetail?.sellerId
              ? QuoteDetail?.sellerId
              : QuoteDetail?.ppdId,
            receipientName: QuoteDetail?.sellerId
              ? QuoteDetail?.sellerName
              : QuoteDetail?.ppdName,
            receipientType: QuoteDetail?.sellerId ? 'SELLER' : 'PPD',
          },
          userType: 'BUYER',
        },
      });
      if (data?.makeTransfer?.success) {
        
        
        acceptRFQHandler(data?.makeTransfer?.paymentId);
        setTranferLoader(false);
        
    
      } else {
        toast.error(data?.makeTransfer?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
        setIsComponentVisible(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };
  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    toastId = toast.loading('Payment Initiated');
    setIsComponentVisible(true);
    setTranferLoader(true);
    const UserId = getUserId();
    try {
      const { data } = await createPayment({
        variables: {
          input: {
            paymentBy: 'RFQ',
            accountId: UserId,
            quoteId: OngoingInviteDetail?.quoteId,
            amount: QuoteDetail?.trackerData?.trackerCost
              ? (
                  parseFloat(QuoteDetail?.trackerData?.trackerCost) +
                  parseFloat(QuoteDetail?.overallPrice)
                ).toFixed(2)
              : parseFloat(QuoteDetail?.overallPrice).toFixed(2),
            receipientEmail: 'vani@yopmail.com', // need to change from admin plaid crdential
            receipientId: QuoteDetail?.sellerId
              ? QuoteDetail?.sellerId
              : QuoteDetail?.ppdId,
            receipientName: QuoteDetail?.sellerId
              ? QuoteDetail?.sellerName
              : QuoteDetail?.ppdName,
            receipientType: QuoteDetail?.sellerId ? 'SELLER' : 'PPD',
            image: receiptUrl,
            referenceId: transactionId,
          },
        },
      });
      if (data?.createPayment?.success) {
        setTimeout(() => {
          
          acceptRFQHandler(data?.createPayment?.paymentId);
          setTranferLoader(false);
        },6000 );
      } else {
        toast.error(data?.createPayment?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
        setIsComponentVisible(false);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.dismiss(toastId);
      setTranferLoader(false);
    }
  };

  const addBankHandler = () => {
    if (ready && fetchToken.length) {
      setAcceptOpen(false);
      if (bankList?.length) setBankListOpen(true);
      else openPlaid();
    }
  };
  // Create accept Rfq  api call
  const acceptRFQHandler = async (paymentId: any) => {
    setLoading(true);
    try {
      const { data } = await acceptRFQ({
        variables: {
          input: {
            quoteId: OngoingInviteDetail?.quoteId,
            rfqType: 'Invited',
            rfqId: RfqId,
            paymentId,
          },
        },
      });
      // @ts-ignore
      if (window.google && window.google.translate) {
        // Remove the google.translate object
        // @ts-ignore
        delete window.google.translate;
      }
      const element = document?.getElementById('google-translate-script');
      if (element) {
        element.remove();
      }
      trackMixpanelEvent(BUYER_RFQSELLER_ONGOING_QUOTE_ACCEPTED, {
        quoteId: QuoteDetail?.id,
        status: data?.acceptRFQ?.success,
        type: 'Invited',
      });
      if (data?.acceptRFQ?.success) {
        setLoading(false);

        setPoIdData(data?.acceptRFQ?.data?.sellerPoId);

        setShowRedirectButton(true);

        setIsComponentVisible(true);

        setCardMove(false);
        setApiSuccess(true);

        // setShowNFTCard(true);
        window.localStorage.setItem('rfqTabIndex', '2');

        // toast.success(data?.acceptRFQ?.message);

        // localStorage.setItem(
        //   'raise-rfq-details',
        //   JSON.stringify(data?.acceptRFQ?.data)
        // );

        refetchBankList();

        // setAcceptOpen(false);
      } else {
        toast.error(data?.acceptRFQ?.message);
        setIsComponentVisible(false);
        setLoading(false);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
    toast.dismiss(toastId);
    setTranferLoader(false);
  };
  const redirectToRFQ = () => {
    window.location.href = `/app/rfq`;
    // GTI
    // routerr.push(`/app/rfq/raise-rfq`);
    setShowRedirectButton(false);
  };

  const MarkQuoteUnread = async (QuoteDataId: any) => {
    try {
      const { data } = await markQuoteUnread({
        variables: {
          input: {
            quoteId: QuoteDataId,
          },
        },
      });
      if (data?.markQuoteUnread?.success) {
        toast.success(data?.markQuoteUnread?.message);
      } else {
        toast.error(data?.markQuoteUnread?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };
   const PayxExtraBody = buildPayxExtraBody(
      PaXUserId(),
      QuoteDetail?.sellerId
                ? QuoteDetail?.sellerId
                : QuoteDetail?.ppdId,
                QuoteDetail?.sellerId
                ? QuoteDetail?.sellerName
                : QuoteDetail?.ppdName,
                 QuoteDetail?.sellerId ? 'SELLER' : 'PPD',
                 'RFQ',
                  "BUYER",
                   getUserId(),
                 sendamount,
                  QuoteDetail?.trackerData?.trackerCost
                ? (
                    parseFloat(QuoteDetail?.trackerData?.trackerCost) +
                    parseFloat(QuoteDetail?.overallPrice)
                  ).toFixed(2)
                : parseFloat(QuoteDetail?.overallPrice).toFixed(2),
                platformfeeamount,
               );
                
  useEffect(() => {
    if (PayxOpen) {
      // Initialize socket listeners
      const cleanup = PayxSocketListeners(
        socket,
        OngoingInviteDetail?.quoteId,
        RfqId,
        QuoteDetail?.trackerData?.trackerCost
          ? (
              parseFloat(QuoteDetail?.trackerData?.trackerCost) +
              parseFloat(QuoteDetail?.overallPrice)
            ).toFixed(2)
          : parseFloat(QuoteDetail?.overallPrice).toFixed(2),
        moment(OngoingInviteDetail?.createdAt)
          .local()
          .format('YYYY-MM-DD')
          .toString(),
          PayxExtraBody,
          setPayxResponse
      );
      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
  }, [socket, PayxOpen, QuoteDetail, OngoingInviteDetail]);

  const MarkQuoteRead = async () => {
    try {
      const { data } = await markQuoteRead({
        variables: {
          input: {
            quoteId: OngoingInviteDetail?.quoteId,
          },
        },
      });
      if (data?.markQuoteRead?.success) {
        toast.success(data?.markQuoteRead?.message);
      } else {
        // toast.error(data?.markQuoteRead?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };

  useEffect(() => {
    if (OngoingInviteDetail?.quote?.newQuote) {
      MarkQuoteRead();
    }
  }, [OngoingInviteDetail]);

  return (
    <>
      <Spinner show={dataLoader}>
        <div className="table-tabs rounded rf-det-container position-relative">
          <div className="d-flex flex-column flex-sm-row justify-content-between detail-top-box2 ms-2">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-1"
              onClick={() => router.back()}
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
            <div className="d-flex mt-5 mt-sm-0">
              <button
                className="btn-relative me-2 bg-accept mt-2"
                disabled={transferLoader}
                onClick={() => {
                  if (!OngoingInviteDetail?.isBankAdded) {
                    const UserId = getUserId();
                    const returnPath = {
                      path: window.location.pathname, // current path
                      userId: UserId, // assuming you have this
                    };
                    sessionStorage.setItem(
                      'pendingBankQuote',
                      JSON.stringify(returnPath)
                    );
                    setShoBankConfimation(true);
                    return;
                  } else {
                    setAcceptOpen(true);
                    trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT, {
                      quoteId: QuoteDetail?.id,
                      rfqType: 'Invited',
                    });
                  }
                }}
              >
                Accept
              </button>
              {/* <button
                className="btn-relative me-2 bg-accept mt-2"
                disabled={transferLoader}
                onClick={() => {
                  setIsComponentVisible(true);
                 setTranferLoader(true);
                 setTimeout(() => {
                  setLoading(false);
      
                  // setPoIdData(data?.acceptRFQ?.data?.sellerPoId);
               
                  setShowRedirectButton(true);
               
                  setIsComponentVisible(true);
                  
                  setCardMove(false);
                 
                  setShowNFTCard(true);
                
                  setCountdown(5);
                 
                  
                 
                 
               
                  
                  refetchBankList();
                
                  setAcceptOpen(false);
                 }, 3000);
                
                }}
              >
                Click Modal
              </button> */}
              <button
                className="btn-relative me-2 bg-reject mt-2"
                onClick={() => {
                  setOpen(true);
                  trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEREJECT, {
                    quoteId: QuoteDetail?.id,
                    rfqType: 'Invited',
                  });
                }}
                disabled={transferLoader}
              >
                Reject
              </button>
              {QuoteDetail?.furtherNegotiationPossible && (
                <button
                  className="btn-relative me-2 mt-2"
                  onClick={() => {
                    setRequestOpen(true);
                    trackMixpanelEvent(
                      BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST,
                      {
                        quoteId: QuoteDetail?.id,
                        rfqType: 'Invited',
                      }
                    );
                  }}
                  disabled={transferLoader}
                >
                  Change Request
                </button>
              )}

              <button
                className="btn-relative mt-2 cursor-pointer"
                onClick={() => {
                  MarkQuoteUnread(OngoingInviteDetail?.quoteId);
                  trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_MARKUNREAD, {
                    quoteId: QuoteDetail?.id,
                    rfqType: 'Invited',
                  });
                }}
              >
                Mark Unread
              </button>
            </div>
          </div>
          <div className="p-2">
            <div className="d-flex justify-content-between">
              <h2 className="table-title1 mt-2">RFQ/Product Details</h2>
              {OngoingInviteDetail?.isSampleOrder && (
                <div>
                  <button className="basic-button mt-2 mt-sm-0">
                    Sample Product
                  </button>
                </div>
              )}
            </div>
            <div className="container max-width-none">
              <div className="row">
                <div className="col-lg-4">
                  <div className="w-100">
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">RFQ ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7"> {RfqId || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Quote ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {OngoingInviteDetail?.quoteId || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {OngoingInviteDetail?.productName || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                 
                      
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Product Type</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {OngoingInviteDetail?.isFutureHarvest
                                  ? 'Future Listing'
                                  : 'Current Listing'}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                             {OngoingInviteDetail?.isFutureHarvest && (
                        <>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Status</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                   {OngoingInviteDetail?.futureHarvestStatus==="harvested"?
                              "Harvested":"Not Harvested"}
                           
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Ready date Range</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {`${moment(
                                  OngoingInviteDetail?.futureHarvestDateRange
                                    ?.startDate
                                ).format('DD/MM/YYYY')} - ${moment(
                                  OngoingInviteDetail?.futureHarvestDateRange
                                    ?.endDate
                                ).format('DD/MM/YYYY')}`}
                              </p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Category</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {OngoingInviteDetail?.category?.name || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Sub Category</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {OngoingInviteDetail?.subCategory?.name || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">RFQ Raised Date</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {moment(OngoingInviteDetail?.createdAt)
                              .local()
                              .format('D-MMM-YY, HH:mm')
                              .toString() || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  <div className="w-100">
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Qty for Quote</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {OngoingInviteDetail?.quantity}{' '}
                            {OngoingInviteDetail?.unit}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">Estimated Price</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {formatDecimalPrice(
                              OngoingInviteDetail?.productUnitPrice *
                                OngoingInviteDetail?.quantity
                            ) || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">HS Code</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {OngoingInviteDetail?.HSNCode || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100">
                        <div className="col-4">
                          <p className="tit-8">
                            Expected Ready For Pick Up (Days)
                          </p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {OngoingInviteDetail?.estimateTime || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100 mt-1">
                      <div className="col-4">
                        <p className="tit-8">Integrity Tracker required?</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {OngoingInviteDetail?.integrityTracker ? 'Yes' : 'No'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <Formik
            initialValues={{
              product_quote_price:
                formatDecimalPrice(QuoteDetail?.productQuotePrice) || 'N/A',
              overall_invoice_amount:
                formatDecimalPrice(QuoteDetail?.overallPrice) || 'N/A',
              estimated_preparation_time:
                QuoteDetail?.estimateTime?.[0] || 'N/A',
              street: QuoteDetail?.pickUpAddress?.addressLine1 || 'N/A',
              address_line: QuoteDetail?.pickUpAddress?.addressLine2 || 'N/A',
              country: QuoteDetail?.pickUpAddress?.country || 'N/A',
              country_label: QuoteDetail?.pickUpAddress?.state || 'N/A',
              city: QuoteDetail?.pickUpAddress?.city || 'N/A',
              zipcode: QuoteDetail?.pickUpAddress?.zipCode || 'N/A',
              details: QuoteDetail?.additionalNotes || 'N/A',
            }}
            enableReinitialize
            onSubmit={(values) => {
              //
            }}
          >
            {({ values, errors, touched, handleChange, handleSubmit }) => (
              <>
                <form onSubmit={handleSubmit} className="p-2">
                  <div className="mb-3 mt-3">
                    <label htmlFor="textarea-input" className="form-big-label">
                      {OngoingInviteDetail?.isSampleOrder
                        ? 'Customization details'
                        : 'Additional notes by Buyer'}
                    </label>
                    <textarea
                      name="details"
                      className="form-control mt-2"
                      id="textarea-input"
                      rows={5}
                      disabled
                      placeholder="Enter Description"
                      value={
                        OngoingInviteDetail?.isSampleOrder
                          ? OngoingInviteDetail?.sampleDescription
                          : OngoingInviteDetail?.additionalNotes || 'N/A'
                      }
                      onChange={handleChange}
                    />
                  </div>
                  {OngoingInviteDetail?.isSampleOrder &&
                    OngoingInviteDetail?.customizationDetails?.length > 0 && (
                      <div className="mb-5">
                        <label className="form-label-custom" htmlFor="name">
                          <span className="form-label-custom">
                            <b>Attached</b>
                          </span>
                        </label>
                        <div className="d-flex gap-2">
                          {OngoingInviteDetail?.customizationDetails?.map(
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
                  <label htmlFor="textarea-input" className="form-big-label">
                    Quote Details
                  </label>
                  <div className="container mt-5 m-0 p-0">
                    <div className="row">
                      <div className="col-12 col-lg-8 col-xl-5">
                        <div className="mb-3">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Product Quote Price ($)
                            </span>
                          </label>
                          <input
                            type="text"
                            id="product_quote_price"
                            disabled
                            className="form-control custom-input"
                            name="product_quote_price"
                            onChange={handleChange}
                            value={values?.product_quote_price}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Overall Estimated Invoice amount ($)
                            </span>
                          </label>
                          <input
                            type="text"
                            id="overall_invoice_amount"
                            disabled
                            className="form-control custom-input"
                            name="overall_invoice_amount"
                            onChange={handleChange}
                            value={values?.overall_invoice_amount}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label className="form-label-custom" htmlFor="name">
                            <span className="form-label-custom">
                              Estimated Preparation Time (Days)
                            </span>
                          </label>
                          <input
                            type="text"
                            id="estimated_preparation_time"
                            disabled
                            className="form-control custom-input"
                            name="estimated_preparation_time"
                            onChange={handleChange}
                            value={values?.estimated_preparation_time}
                            required
                          />
                        </div>
                        <label
                          htmlFor="textarea-input"
                          className="form-big-label mb-3"
                        >
                          Pick Up Address
                        </label>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            disabled
                            className="form-control custom-input"
                            name="street"
                            onChange={handleChange}
                            value={values?.street}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            disabled
                            className="form-control custom-input"
                            name="address_line"
                            onChange={handleChange}
                            value={values?.address_line}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            disabled
                            className="form-control custom-input"
                            name="country"
                            onChange={handleChange}
                            value={values?.country}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            disabled
                            className="form-control custom-input"
                            name="country_label"
                            onChange={handleChange}
                            value={values?.country_label}
                            required
                          />
                        </div>

                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            disabled
                            className="form-control custom-input"
                            name="city"
                            onChange={handleChange}
                            value={values?.city}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <input
                            type="text"
                            id="name"
                            disabled
                            className="form-control custom-input"
                            name="zipcode"
                            onChange={handleChange}
                            value={values?.zipcode}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label
                      htmlFor="textarea-input"
                      className="form-big-label mb-3"
                    >
                      Package Dimension/Weight
                    </label>
                    {QuoteDetail?.packageDimensions?.map(
                      (item: any, index: any) => (
                        <div key={index} className="container p-0 m-0 mt-2">
                          <div className="row p-0 m-0">
                            <div className="col-12 col-sm-6 m-0 p-0">
                              <label
                                className="form-label-custom"
                                htmlFor="name"
                              >
                                <span className="form-label-custom">
                                  Dimension (L x W x H Per Box)
                                </span>
                              </label>
                              <div className="d-flex align-items-center">
                                <span className="form-label-custom me-2">
                                  Length
                                </span>
                                <input
                                  type="text"
                                  id="quantity"
                                  disabled
                                  className="form-control custom-input w-50 me-2"
                                  name="length"
                                  onChange={handleChange}
                                  value={item?.length || 'N/A'}
                                  required
                                />
                                <span className="form-label-custom me-2">
                                  Width
                                </span>
                                <input
                                  type="text"
                                  id="quantity"
                                  disabled
                                  className="form-control custom-input w-50 me-2"
                                  name="width"
                                  onChange={handleChange}
                                  value={item?.width || 'N/A'}
                                  required
                                />
                                <span className="form-label-custom me-2">
                                  Height
                                </span>
                                <input
                                  type="text"
                                  id="quantity"
                                  disabled
                                  className="form-control custom-input w-50 me-2"
                                  name="height"
                                  onChange={handleChange}
                                  value={item?.height || 'N/A'}
                                  required
                                />
                                <div className="custom-select-dropdown w-50">
                                  <select
                                    className="form-control"
                                    name="measurementUnit"
                                    onChange={handleChange}
                                    value={item?.measurementUnit || 'N/A'}
                                    required
                                    disabled
                                  >
                                    <option value={item?.measurementUnit}>
                                      {item?.measurementUnit?.toUpperCase() ||
                                        'N/A'}
                                    </option>
                                  </select>
                                </div>
                              </div>
                            </div>
                            <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                              <label
                                className="form-label-custom"
                                htmlFor="name"
                              >
                                <span className="form-label-custom ms-2">
                                  Weight(Per Box)
                                </span>
                              </label>
                              <div className="d-flex align-items-center">
                                <input
                                  type="text"
                                  id="quantity"
                                  disabled
                                  className="form-control custom-input w-50 ms-2 me-2"
                                  name="weight"
                                  onChange={handleChange}
                                  value={item?.weight || 'N/A'}
                                  required
                                />
                                <div className="custom-select-dropdown w-50">
                                  <select
                                    className="form-control"
                                    name="unit"
                                    onChange={handleChange}
                                    value={item?.unit || 'N/A'}
                                    required
                                    disabled
                                  >
                                    <option value={item?.unit}>
                                      {item?.unit?.toUpperCase() || 'N/A'}
                                    </option>
                                  </select>
                                </div>
                              </div>
                            </div>
                            <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                              <label
                                className="form-label-custom"
                                htmlFor="name"
                              >
                                <span className="form-label-custom ms-2">
                                  Number of Boxes
                                </span>
                              </label>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 ms-2"
                                name="no_of_box"
                                onChange={handleChange}
                                value={item?.boxCount || 'N/A'}
                                required
                              />
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                  {QuoteDetail?.trackerData?.trackerRequired && (
                    <div className="mb-3">
                      <label
                        htmlFor="textarea-input"
                        className="form-big-label mb-3"
                      >
                        Tracker Requirement
                      </label>

                      <div className="container p-0 m-0 mt-2">
                        <div className="row p-0 m-0">
                          <div className="d-flex align-items-center  pr-6">
                            {/* <div className="d-flex align-items-center "> */}
                            <div className="d-flex gap-2 align-items-center">
                              <span className="form-label-custom ">
                                No. of pallets
                              </span>
                              <input
                                type="Number"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-25 "
                                name="length"
                                value={QuoteDetail?.trackerData?.pallets}
                                required
                              />
                            </div>
                            <div className="d-flex gap-2  align-items-center">
                              <span className="form-label-custom ">
                                Boxes/Pallet
                              </span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-25"
                                name="width"
                                // onChange={handleChange}
                                value={QuoteDetail?.trackerData?.boxesPerPallet}
                                required
                              />
                            </div>
                            <div className="d-flex gap-2 align-items-center">
                              <span className="form-label-custom ">
                                Tracker/Pallet
                              </span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-25"
                                name="height"
                                // onChange={handleChange}
                                value={
                                  QuoteDetail?.trackerData?.trackerPerPallet
                                }
                                required
                              />
                            </div>
                            <div className="d-flex gap-2  align-items-center">
                              <span className="form-label-custom ">
                                Trackers required
                              </span>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-25 "
                                name="height"
                                // onChange={handleChange}
                                value={
                                  QuoteDetail?.trackerData?.trackerRequired
                                }
                                required
                              />
                            </div>
                            <div>
                              <span className="form-label-custom ">
                                Total Cost $=
                                {QuoteDetail?.trackerData?.trackerCost}
                              </span>
                            </div>
                          </div>
                          {/* </div> */}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mb-3 mt-3">
                    <label
                      htmlFor="textarea-input"
                      className="form-label-custom"
                    >
                      Additional notes
                    </label>

                    <textarea
                      name="details"
                      className="form-control"
                      id="textarea-input"
                      rows={10}
                      disabled
                      placeholder="Enter Description"
                      value={QuoteDetail?.additionalNotes}
                      onChange={handleChange}
                    />
                  </div>
                </form>
              </>
            )}
          </Formik>
          {open && (
            <CancelOpenRfq
              quoteId={OngoingInviteDetail?.quoteId}
              refetch={() => {
                router.back();
              }}
              type="reject"
              quoteType="Invited"
              rfqId={RfqId}
              onClose={() => setOpen(false)}
            />
          )}
          {requestOpen && (
            <Request
              refetch={() => {
                router.back();
              }}
              quoteData={QuoteDetail}
              quoteId={OngoingInviteDetail?.quoteId}
              onClose={() => setRequestOpen(false)}
            />
          )}
          {acceptOpen && (
            <ConfirmationModal
              title="Accept Confirmation"
              subtitle="Are you sure you want to accept this RFQ?"
              btnName1="Yes"
              btnName2="No"
              onClose={() => setAcceptOpen(false)}
              loading={loading}
              successHandler={() => {
                setOptionMethod(true);
              }}
            />
          )}
          {optionMethod && (
            <PayxConfirmationModal
              // title="Payment Options"
              // subtitle="Choose Your Payment Options"
              // btnName1="Plaid"
              // btnName2="PayX"
              // btnName3="Cancel"
              // btnName4="Direct Transfer"
              OrderDetail={OngoingInviteDetail}
              prefixType="seller"
              ordertype="rfq"
              setamount={setamount}
              setplatformamount={setplatformamount}
              setsendamount={setsendamount}
              TrackerCost={parseFloat(
                QuoteDetail?.trackerData?.trackerCost
              ).toFixed(2)}
              actualorder={parseFloat(QuoteDetail?.overallPrice).toFixed(2)}
              TrackerNumber={QuoteDetail?.trackerData?.trackerRequired}
              orderAmount={
                QuoteDetail?.trackerData?.trackerCost
                  ? (
                      parseFloat(QuoteDetail?.trackerData?.trackerCost) +
                      parseFloat(QuoteDetail?.overallPrice)
                    ).toFixed(2)
                  : parseFloat(QuoteDetail?.overallPrice).toFixed(2)
              }
              integrityTracker={OngoingInviteDetail?.integrityTracker}
              onClose={() => {
                setOptionMethod(false);
                setAcceptOpen(false);
              }}
              loading={loading}
              successHandler={() => {
                addBankHandler();
              }}
              PayxSuccessHandler={() => {
                setPAyxOpen(true);
                setAcceptOpen(false);
                setOptionMethod(false);
              }}
              DirectBankSuccessHandler={() => {
                setDirectOpen(true);
                setAcceptOpen(false);
                setOptionMethod(false);
              }}
            />
          )}
          {showBankConfirmation && (
            <BankConfirmationModal
              onClose={() => setShoBankConfimation(false)}
            />
          )}

          {bankListOpen && (
            <BankListModal
              banks={bankList}
              loading={bankLoader}
              addBank={() => {
                setBankListOpen(false);
                setExistingModal(true);
                ready && fetchToken.length && openPlaid();
              }}
              onClose={() => {
                setBankListOpen(false);
                setExistingModal(false);
              }}
              successHandler={() => {
                makeTransferApiCall();
                setPAyxOpen(false);
                setDirectOpen(false);
                setOptionMethod(false);
              }}
              selectedBank={selectedBank}
              setSelectedBank={setSelectedBank}
            />
          )}
          {PayxOpen && (
            
            <PayXPaymentModal
           payxResponse={payxResponse}
              onClose={() => {

                setPAyxOpen(false);
                setOptionMethod(false);

              }}
              acceptOrder={(transactionId: string) => acceptRFQHandler(transactionId)}
              setIsComponentVisible={setIsComponentVisible}
              animation={true}
            />
            )}
          {DirectOpen && (
            <DirectBankModal
              onClose={() => {
                setDirectOpen(false);
                setOptionMethod(false);
              }}
              country={OngoingInviteDetail?.country}
              onSubmit={makeDirectTransferApiCall}
            />
          )}
        </div>

        {isComponentVisible && (
          <MovingCard
            PoIDData={PoIDData}
            showNFTCard={showNFTCard}
            OngoingInviteDetail={OngoingInviteDetail}
            isCardMove={isCardMove}
            countdown={countdown}
            showRedirectButton={showRedirectButton}
            redirectToRFQ={redirectToRFQ}
            setCountdown={setCountdown}
            apiSuccess={apiSuccess}
            setShowNFTCard={setShowNFTCard}
          />
        )}
      </Spinner>
    </>
  );
}
