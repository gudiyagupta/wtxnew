'use client';
import { useQuery, useMutation } from '@apollo/client';
import { Formik } from 'formik';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import { usePlaidLink } from 'react-plaid-link';
import toast from 'react-hot-toast';
import parse from 'html-react-parser';

import {
  GET_RFQ_PPD_QUOTE_DETAIL,
  GET_LINK_TOKEN,
  FETCH_BANK_LIST,
} from '../../../../../../../../graphql/queries';
import ConfirmationModal from '../../../../../../../../components/modal/confirmation-modal';
import CancelOpenRfq from '../../../../../../../../components/modal/cancel-rfq-modal';
import Request from '../../../../../../../../components/modal/change-request-modal';
import {
  ACCEPT_PPD_RFQ,
  STORE_PLAID_CREDENTIALS,
  MAKE_TRANSFER,
  MARK_UNREAD,
  MARK_READ,
} from '../../../../../../../.././graphql/mutation';
import BankListModal from '../../../../../../../../components/modal/select-bank';
import 'react-datepicker/dist/react-datepicker.css';
import ViewFullScreen from 'apps/buyer/components/view-full-screen';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import { PayxSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import {
  BUYER_RFQ_GOX_ONGOING_CHANGE_REQUEST,
  BUYER_RFQ_GOX_ONGOING_MARKUNREAD,
  BUYER_RFQ_PPD_ONGOING_QUOTEACCEPT,
  BUYER_RFQ_PPD_ONGOING_QUOTEREJECT,
  BUYER_RFQPPD_ONGOING_QUOTE_ACCEPTED,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { buildPayxExtraBody, formatDecimalPrice } from 'apps/buyer/utils/functions';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import Cookies from 'js-cookie';
import AiMatchBreakdown from 'apps/buyer/components/cards/AiMatchBreakdown';

type Props = {
  params: { id: string; sellerId: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const pathName = usePathname();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [Fullscreenopen, setFullscreenopen] = useState<boolean>(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [bankListOpen, setBankListOpen] = useState(false);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [amount, setamount] = useState('');
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [bankList, setBankList] = useState([]);
  const [transferLoader, setTranferLoader] = useState(false);
  const [markQuoteUnread] = useMutation(MARK_UNREAD);
  const [markQuoteRead] = useMutation(MARK_READ);
    const [sendamount,setsendamount]=useState('');
  const [platformfeeamount,setplatformamount]=useState('')
  const [payxResponse,setPayxResponse]=useState<any>([])
  let toastId: any;
  useSocketHook(pathName);
  const [acceptRFQPPD] = useMutation(ACCEPT_PPD_RFQ);
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
    const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';
    
    return PayxId;
  };
  const RfqId: any = params.sellerId;
  const QuoteId: any = params.id;
  const { loading: dataLoader, data } = useQuery(GET_RFQ_PPD_QUOTE_DETAIL, {
    variables: {
      input: {
        quoteId: RfqId,
        rfqId: QuoteId,
      },
    },
  });
  const Rfq_Ppd_Quote_Detail = data?.getPPDRFQDetails?.data;
  const QuoteDetail = data?.getPPDRFQDetails?.data?.quote;

  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });
  const [makeTransfer] = useMutation(MAKE_TRANSFER, {
    context: { clientName: 'plaid' }, // Set the endpoint context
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

  const makeTransferApiCall = async () => {
    if (selectedBank?.balances?.available < QuoteDetail?.overallPrice) {
      toast.error('Insufficient Funds!');
      return;
    }
    toastId = toast.loading('Payment Initiated');
    setTranferLoader(true);
    try {
      const { data } = await makeTransfer({
        variables: {
          input: {
            accountId: selectedBank?.account_id,
            amount: parseFloat(QuoteDetail?.overallPrice)
              .toFixed(2)
              ?.toString(),
            // Todo : Harcoded for now - Remove after confirmation with Vipin
            receipientEmail: 'vani@yopmail.com',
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
        // setIsComponentVisible(true);
        // setTimeout(() => {
        acceptRFQHandler(data?.makeTransfer?.paymentId);
        //   setIsComponentVisible(false);
        // }, 12000);
      } else {
        toast.error(data?.makeTransfer?.message);
        toast.dismiss(toastId);
        setTranferLoader(false);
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
    setTranferLoader(true);
    const UserId = getUserId();
    try {
      const { data } = await createPayment({
        variables: {
          input: {
            paymentBy: 'RFQ',
            accountId: UserId,
            amount: parseFloat(QuoteDetail?.overallPrice)
              .toFixed(2)
              ?.toString(),
            quoteId: RfqId,
            // Todo : Harcoded for now - Remove after confirmation with Vipin
            receipientEmail: 'vani@yopmail.com',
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
        acceptRFQHandler(data?.createPayment?.paymentId);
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
               (QuoteDetail?.overallPrice)?.toFixed(2)?.toString(),
              platformfeeamount,
             );
         
  useEffect(() => {
    if (PayxOpen) {
      // Initialize socket listeners
      const cleanup = PayxSocketListeners(
        socket,
        RfqId,
        QuoteId,
        parseFloat(QuoteDetail?.overallPrice).toFixed(2).toString(),
        moment(Rfq_Ppd_Quote_Detail?.createdAt)
          .local()
          .format('YYYY-MM-DD')
          .toString(),
          PayxExtraBody,
          setPayxResponse
      );
      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
  }, [socket, PayxOpen, QuoteDetail, Rfq_Ppd_Quote_Detail]);

  const addBankHandler = () => {
    if (ready && fetchToken.length) {
      setAcceptOpen(false);
      if (bankList?.length) setBankListOpen(true);
      else openPlaid();
    }
  };

  const acceptRFQHandler = async (paymentId: any) => {
    setLoading(true);
    try {
      const { data } = await acceptRFQPPD({
        variables: {
          quoteId: RfqId,
          paymentId: paymentId,
        },
      });
      trackMixpanelEvent(BUYER_RFQPPD_ONGOING_QUOTE_ACCEPTED, {
        quoteId: QuoteDetail?.id,
        status: data?.acceptRFQPPD?.success,
        type: 'open',
      });
      if (data?.acceptRFQPPD?.success) {
        toast.success(data?.acceptRFQPPD?.message);
        // redirect to ppd accepted rfq details
        if (data?.acceptRFQPPD?.id) {
          window.location.href = `/app/rfq/view-details/accepted/ppd/received/${data?.acceptRFQPPD?.id}`;
        } else {
          window.location.href = '/app/rfq';
        }
        setAcceptOpen(false);
      } else {
        toast.error(data?.acceptRFQPPD?.message);
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
    toast.dismiss(toastId);
    setTranferLoader(false);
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
  const MarkQuoteRead = async () => {
    try {
      const { data } = await markQuoteRead({
        variables: {
          input: {
            quoteId: RfqId,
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
    if (RfqId) {
      MarkQuoteRead();
    }
  }, [RfqId]);
  return (
    <>
      <Spinner show={dataLoader}>
        <div className="table-tabs rounded rf-det-container position-relative">
          <div className="d-flex justify-content-between flex-column flex-sm-row detail-top-box2 ms-2 mt-1">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container"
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
              <h5 className="back-button m-0">View Details</h5>
            </div>
            <div className="d-flex mt-5 mt-sm-0">
              <button
                className="btn-relative me-2 bg-accept mt-1"
                onClick={() => {
                  if (!Rfq_Ppd_Quote_Detail?.isBankAdded) {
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
                    trackMixpanelEvent(BUYER_RFQ_PPD_ONGOING_QUOTEACCEPT, {
                      quoteId: QuoteDetail?.id,
                      rfqType: 'open',
                    });
                  }
                }}
                disabled={transferLoader}
              >
                Accept
              </button>
              <button
                className="btn-relative me-2 bg-reject mt-1"
                onClick={() => {
                  setOpen(true);
                  trackMixpanelEvent(BUYER_RFQ_PPD_ONGOING_QUOTEREJECT, {
                    quoteId: QuoteDetail?.id,
                    rfqType: 'open',
                  });
                }}
                disabled={transferLoader}
              >
                Reject
              </button>
              {QuoteDetail?.furtherNegotiationPossible && (
                <button
                  className="btn-relative me-2 mt-1"
                  onClick={() => {
                    setRequestOpen(true);
                    trackMixpanelEvent(BUYER_RFQ_GOX_ONGOING_CHANGE_REQUEST, {
                      quoteId: QuoteDetail?.id,
                      rfqType: 'open',
                    });
                  }}
                  disabled={transferLoader}
                >
                  Change Request
                </button>
              )}

              <button
                className="btn-relative mt-1 cursor-pointer"
                onClick={() => {
                  MarkQuoteUnread(RfqId);
                  trackMixpanelEvent(BUYER_RFQ_GOX_ONGOING_MARKUNREAD, {
                    quoteId: QuoteDetail?.id,
                    rfqType: 'open',
                  });
                }}
              >
                Mark Unread
              </button>
            </div>
          </div>
          <div className="p-2">
            <h2 className="table-title1 mt-2">RFQ/Product Details</h2>
            <div className="container max-width-none">
              <div className="row">
                <div className="col-lg-4">
                  <div className="w-100">
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-1">
                        {/* <div className="col-4">
                          <p className="tit-8">PO ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            # {Rfq_Ppd_Quote_Detail?.sellerPoId || 'N/A'}
                          </p>
                        </div> */}
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-1">
                        <div className="col-4">
                          <p className="tit-8">RFQ ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7"> {QuoteId || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-1">
                        <div className="col-4">
                          <p className="tit-8">Quote ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7"> {RfqId || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-1">
                        <div className="col-4">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {Rfq_Ppd_Quote_Detail?.productName || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-1">
                        <div className="col-4">
                          <p className="tit-8">RFQ Raised Date</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">
                            {' '}
                            {moment(Rfq_Ppd_Quote_Detail?.createdAt)
                              .local()
                              .format('D-MMM-YY')
                              .toString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                   <div className='col-lg-8'>
                                        <div className='container  row mt-2 mb-2'>

<AiMatchBreakdown
  type="ppd"
  scores={{
    productScore: QuoteDetail?.productScore,
    deliveryScore: QuoteDetail?.deliveryScore,
    priceScore: QuoteDetail?.priceScore,
    totalScore: QuoteDetail?.totalScore,
    quantityScore:QuoteDetail?.quantityScore,
    notesScore:QuoteDetail?.notesScore
  }}
/>
                  </div>
                                  </div>
                </div>
              </div>
            </div>
          </div>
          <Formik
            initialValues={{
              overall_invoice_amount:
                formatDecimalPrice(QuoteDetail?.overallPrice) || 'N/A',

              details: QuoteDetail?.additionalNotes || 'N/A',
            }}
            enableReinitialize
            onSubmit={(values) => {
              //
            }}
          >
            {({
              values,
              handleChange,
              handleSubmit,
              /* and other goodies */
            }) => (
              <>
                <form onSubmit={handleSubmit} className="p-2">
                  {/* <div className="mb-3 mt-3">
                    <label htmlFor="textarea-input" className="form-big-label">
                      Packaging Requirements and Additional Notes
                    </label>
                    <p className="tit-7 m-0 mt-2">
                      {(Rfq_Ppd_Quote_Detail?.additionalNotes &&
                        parse(Rfq_Ppd_Quote_Detail?.additionalNotes)) ||
                        'N/A'}
                    </p>
                  </div> */}
                  <div className=" mt-5">
                    <div className="row align-items-center">
                      <div className="col-md-12 col-xs-12">
                        <div className="d-flex justify-content-between align-items-center mb-0 fw-bold text-dark">
                          Packaging Requirements and additional notes
                          <button
                            className={`btn-order-history  viewFullScreen-btn btn-sm fs-6 text-end mt-2 mb-4 ${
                              Rfq_Ppd_Quote_Detail?.additionalNotes &&
                              Rfq_Ppd_Quote_Detail?.additionalNotes.length < 300
                                ? 'cursor-not-allowed'
                                : 'cursor-pointer'
                            }`}
                            onClick={() => setFullscreenopen(true)}
                            disabled={
                              Rfq_Ppd_Quote_Detail?.additionalNotes?.length <
                              300
                            }
                          >
                            View on Full Screen
                          </button>
                        </div>
                        <div className="note-parse-html">
                          {(Rfq_Ppd_Quote_Detail?.additionalNotes &&
                            parse(Rfq_Ppd_Quote_Detail?.additionalNotes)) ||
                            'N/A'}
                        </div>
                      </div>
                      {/* <div className="col-md-3 col-xs-12 text-md-end text-sm-unset">
                   
                  </div> */}
                    </div>
                    <div className="d-flex flex-row gap-4 cursor-pointer flex-wrap mt-7">
                      {Rfq_Ppd_Quote_Detail?.attachments?.map(
                        (media: any, i: any) => (
                          <div key={i} className="mb-6">
                            {media?.type === 'image' ? (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={media?.url}
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'cover',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                              </div>
                            ) : media?.type === 'video' ? (
                              <div className="h-100  image-container1 d-flex rfq-details2">
                                <div className="d-block">
                                  <a
                                    href={media?.url}
                                    target="_blank"
                                    className="d-flex gap-2 mx-2 position-relative rounded-2 text-dark  overflow-auto "
                                    key={i}
                                  >
                                    <video
                                      autoPlay
                                      muted
                                      loop
                                      className="d-block object-fit-contain w-auto company_profile_images"
                                      height={100}
                                      style={{
                                        cursor: 'pointer',
                                        borderRadius: 7,
                                      }}
                                    >
                                      <source
                                        src={media?.url}
                                        type="video/mp4"
                                      />
                                    </video>
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <div className="position-relative ">
                                <a href={media?.url} target="_blank">
                                  <img
                                    alt="docx"
                                    src={
                                      'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                    }
                                    height={100}
                                    width={100}
                                    style={{
                                      cursor: 'pointer',
                                      objectFit: 'contain',
                                      borderRadius: 7,
                                    }}
                                  />
                                </a>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>
                    {/* <div className="row">
                  <div className="col-12">
                    <p>{Rfq_Ppd_Quote_Detail?.quote?.additionalNotes}</p>
                  </div>
                </div> */}
                  </div>
                  <div className="container max-width-none">
                    <div className="row">
                      <div className="col-lg-5">
                        <div className="w-100">
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100 mt-1">
                              <div className="col-4">
                                <p className="tit-8">Expected Price ($)</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  $
                                  {Rfq_Ppd_Quote_Detail?.expectedPrice || 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                          {Rfq_Ppd_Quote_Detail?.estimateTime && (
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100 mt-1">
                                <div className="col-4">
                                  <p className="tit-8">
                                   Expected Delivery Time (Days)
                                  </p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {Rfq_Ppd_Quote_Detail?.estimateTime}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  {Rfq_Ppd_Quote_Detail?.deliveryAddress?.map(
                    (item: any, index: any) => {
                      return (
                        <>
                          <div className="container mt-5 m-0 p-0">
                            <div className="row">
                              <div className="col-12 col-lg-8 col-xl-5">
                                <label
                                  htmlFor="textarea-input"
                                  className="form-big-label mb-3"
                                >
                                  Delivery Address {index + 1}
                                </label>
                                <div className="mb-3">
                                  <input
                                    type="text"
                                    id="name"
                                    disabled
                                    className="form-control custom-input"
                                    name="street"
                                    onChange={handleChange}
                                    value={item?.addressLine1 || 'N/A'}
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
                                    value={item?.country || 'N/A'}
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
                                    value={item?.state || 'N/A'}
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
                                    value={item?.addressLine2 || 'N/A'}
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
                                    value={item?.city || 'N/A'}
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
                                    value={item?.zipCode || 'N/A'}
                                    required
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    }
                  )}

                  <div className="mb-5 mt-5">
                    <label
                      htmlFor="textarea-input"
                      className="form-big-label mb-3"
                    >
                      Pickup Package Dimension/Weight
                    </label>
                    {Rfq_Ppd_Quote_Detail?.packageDimensions?.map(
                      (item: any) => (
                        <div key={item} className="container p-0 m-0 mt-2">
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
                                  value={item.length || 'N/A'}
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
                                  value={item.width || 'N/A'}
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
                                  value={item.height || 'N/A'}
                                  required
                                />
                                <div className="custom-select-dropdown w-100">
                                  <select
                                    className="form-control"
                                    name="weight_unit"
                                    value={item.measurementUnit}
                                    required
                                    disabled
                                  >
                                    <option value={item.measurementUnit}>
                                      {item.measurementUnit?.toUpperCase() ||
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
                                <span className="form-label-custom">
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
                                  value={item.weight || 'N/A'}
                                  required
                                />
                                <div className="custom-select-dropdown w-100">
                                  <select
                                    className="form-control"
                                    name="unit"
                                    value={item.unit || 'N/A'}
                                    required
                                    disabled
                                  >
                                    <option value={item.unit}>
                                      {item.unit?.toUpperCase() || 'N/A'}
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
                                <span className="form-label-custom">
                                  Number of Boxes
                                </span>
                              </label>
                              <input
                                type="text"
                                id="quantity"
                                disabled
                                className="form-control custom-input w-50 ms-2"
                                name="no_of_box"
                                value={item.boxCount || 'N/A'}
                                required
                              />
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                  <div className="row">
                    <div className="col-12 col-md-12 col-lg-12 ">
                      <div className="row">
                        <div className="">
                          <h5 className="mt-5">Raw Material Requirements</h5>
                          {QuoteDetail?.additionalRequiredProduct?.map(
                            (packageItem: any, index: number) => (
                              <>
                                <div className="row align-items-center mb-3  position-relative">
                                  <div className="col-md-10 ">
                                    <div className="d-flex gap-5 mt-3">
                                      <div className="d-flex align-items-center input-group me-1">
                                        <label htmlFor="name " className="me-4">
                                          Raw Material {index + 1}
                                        </label>
                                        <input
                                          type="text"
                                          id="name"
                                          className="form-control "
                                          placeholder="Raw material"
                                          disabled
                                          value={packageItem.name}
                                        />
                                      </div>
                                      <div className="d-flex align-items-center input-group me-1">
                                        <label
                                          htmlFor="quantity"
                                          className="me-2"
                                        >
                                          Quantity
                                        </label>
                                        <input
                                          type="text"
                                          id="quantity"
                                          className="form-control"
                                          disabled
                                          value={packageItem.quantity}
                                          placeholder="Quantity"
                                        />
                                      </div>

                                      <select
                                        className="input-group-text dropdown_small_screen"
                                        id="unit"
                                        disabled
                                        value={packageItem.unit}
                                      >
                                        <option value="">Select</option>
                                        <option value="tons">tons</option>
                                        <option value="kilograms">
                                          kilograms
                                        </option>
                                        <option value="meters">meters</option>
                                        <option value="units">units</option>
                                        <option value="litres">Litres</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div className="col-md-1 mt-1 d-none d-md-flex align-items-start justify-content-start p-0 m-0"></div>
                                </div>
                              </>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <label htmlFor="textarea-input" className="form-big-label">
                    Quote Details
                  </label>
                  <div className="container max-width-none mt-2">
                    <div className="row">
                      <div className="col-lg-5">
                        <div className="w-100">
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100 mt-1">
                              <div className="col-4">
                                <p className="tit-8">Overall Estimated Price</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  $ {QuoteDetail?.overallPrice || 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <label
                    htmlFor="textarea-input"
                    className="form-big-label mt-5 mb-2"
                  >
                   Estimated Delivery Time
                  </label>
                  <div className="container max-width-none">
                    {QuoteDetail?.estimateTime?.map((item: any, index: any) => {
                      return (
                        <>
                          <div className="row">
                            <div className="col-lg-5">
                              <div className="w-100">
                                <div className="d-flex align-items-center info-item1">
                                  <div className="row w-100 mt-1">
                                    <div className="col-4">
                                      <p className="tit-8">
                                        Estimated Delivery Time (Days){' '}
                                      </p>
                                    </div>
                                    <div className="col-8">
                                      <p className="tit-7">{item}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      );
                    })}
                  </div>
                  <div className="mb-3 mt-5">
                    <label htmlFor="textarea-input" className="form-big-label">
                      Additional notes
                    </label>

                    <textarea
                      name="details"
                      className="form-control mt-2"
                      id="textarea-input"
                      rows={5}
                      disabled
                      placeholder="Enter Description"
                      value={values.details}
                      onChange={handleChange}
                    />
                  </div>
                </form>
              </>
            )}
          </Formik>
          {open && (
            <CancelOpenRfq
              quoteId={RfqId}
              refetch={() => {
                router.back();
              }}
              type="reject"
              rfqType="Invited"
              quoteType="ppd"
              rfqId={QuoteId}
              onClose={() => setOpen(false)}
              onOpen={() => {
                //
              }}
            />
          )}
          {showBankConfirmation && (
            <BankConfirmationModal
              onClose={() => setShoBankConfimation(false)}
            />
          )}
          {requestOpen && (
            <Request
              refetch={() => {
                router.back();
              }}
              type="PPDRequest"
              quoteId={RfqId}
              quoteData={QuoteDetail}
              onClose={() => setRequestOpen(false)}
            />
          )}
          {Fullscreenopen && (
            <ViewFullScreen
              onClose={() => setFullscreenopen(false)}
              content={Rfq_Ppd_Quote_Detail?.additionalNotes}
              isParse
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
              // btnName4="Direct Transfer"
              // btnName3="Cancel"
              OrderDetail={Rfq_Ppd_Quote_Detail}
              prefixType="ppd"
              ordertype="rfq"
              setamount={setamount}
                 setplatformamount={setplatformamount}
              setsendamount={setsendamount}
              orderAmount={parseFloat(QuoteDetail?.overallPrice).toFixed(2)}
              integrityTracker={false}
              DirectBankSuccessHandler={() => {
                setDirectOpen(true);
                setAcceptOpen(false);
                setOptionMethod(false);
              }}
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
             
                  animation={false}
            />
          )}
          {DirectOpen && (
            <DirectBankModal
              onClose={() => {
                setDirectOpen(false);
                setOptionMethod(false);
              }}
              country={Rfq_Ppd_Quote_Detail?.country}
              onSubmit={makeDirectTransferApiCall}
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
                setOptionMethod(false);
                setDirectOpen(false);
              }}
              selectedBank={selectedBank}
              setSelectedBank={setSelectedBank}
            />
          )}
        </div>
      </Spinner>
      {/* {isComponentVisible && (
        <MovingCard OngoingInviteDetail={Rfq_Ppd_Quote_Detail} />
      )} */}
    </>
  );
}
