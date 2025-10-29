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
  GET_LINK_TOKEN,
  FETCH_BANK_LIST,
  GET_RFQ_TRANSX_DETAIL,
  GET_TRANSX_QUOTE_DETAIL,
} from '../../../../../../../../graphql/queries';
import dropdown from '../../../../../../../../assets/dropdown.png';
import ConfirmationModal from '../../../../../../../../components/modal/confirmation-modal';
import CancelOpenRfq from '../../../../../../../../components/modal/cancel-rfq-modal';
import Request from '../../../../../../../../components/modal/change-request-modal';
import {
  ACCEPT_PPD_RFQ,
  STORE_PLAID_CREDENTIALS,
  MAKE_TRANSFER,
  MARK_UNREAD,
  MARK_READ,
  ACCEPT_TRANSX_RFQ,
} from '../../../../../../../.././graphql/mutation';
import BankListModal from '../../../../../../../../components/modal/select-bank';
import 'react-datepicker/dist/react-datepicker.css';
import ViewFullScreen from 'apps/buyer/components/view-full-screen';
import SubOrderDetails from 'apps/buyer/components/suborderDetail/page';
import SellerShipmentDetail from 'apps/buyer/components/sellerShip/SellerShipDetail';
import { initialState } from 'apps/buyer/store/reducer/auth';
import { COUNTRIES_STATES_API } from 'apps/buyer/constants/env';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import { PayxSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import {
  BUYER_RFQ_GOX_ONGOING_CHANGE_REQUEST,
  BUYER_RFQ_GOX_ONGOING_MARKUNREAD,
  BUYER_RFQ_GOX_ONGOING_QUOTEACCEPT,
  BUYER_RFQ_GOX_ONGOING_QUOTEREJECT,
  BUYER_RFQGOX_ONGOING_QUOTE_ACCEPTED,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import Cookies from 'js-cookie';
import AiMatchBreakdown from 'apps/buyer/components/cards/AiMatchBreakdown';
import { buildPayxExtraBody } from 'apps/buyer/utils/functions';

type Props = {
  params: { id: string; sellerId: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const pathName = usePathname();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [countries, setCountries] = useState<
    { name: string; states: string[] }[]
  >([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [Fullscreenopen, setFullscreenopen] = useState<boolean>(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [bankListOpen, setBankListOpen] = useState(false);
  const [amount, setamount] = useState('');
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [transferLoader, setTranferLoader] = useState(false);
  const [markQuoteUnread] = useMutation(MARK_UNREAD);
  const [markQuoteRead] = useMutation(MARK_READ);
    const [sendamount,setsendamount]=useState('');
  const [platformfeeamount,setplatformamount]=useState('')
  const [payxResponse,setPayxResponse]=useState<any>([])
  useSocketHook(pathName);
  let toastId: any;
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const [initialValues, setInitialValues] = useState({
    addressLine1: '',
    addressLine2: '',
    country: '',
    state: '',
    zipCode: '',
    city: '',
    deliveryAddress: {
      addressLine1: '',
      addressLine2: '',
      country: '',
      state: '',
      zipCode: '',
      city: '',
    },
  });
  const [acceptTransxRFQ] = useMutation(ACCEPT_TRANSX_RFQ);
  const RfqId: any = params.sellerId;
  const QuoteId: any = params.id;
    const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';
    
    return PayxId;
  };
  const { loading: dataLoader, data } = useQuery(GET_RFQ_TRANSX_DETAIL, {
    variables: {
      input: {
        quoteId: RfqId,
        rfqId: QuoteId,
      },
    },
  });
  const { data: transxQuoteDetail } = useQuery(GET_TRANSX_QUOTE_DETAIL, {
    variables: {
      input: {
        id: RfqId,
      },
    },
  });
  const Rfq_Ppd_Quote_Detail = data?.getTransxRFQDetails?.data;
  const QuoteDetail = data?.getTransxRFQDetails?.data?.quote;
  const TransXQuoteDetailData = transxQuoteDetail?.QuotationDetails?.data;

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
    // Fetch countries and their states from an API
    const fetchCountries = async () => {
      try {
        const response = await fetch(COUNTRIES_STATES_API as string);
        const data = await response.json();
        setCountries(data.data);
      } catch (error) {
        console.error('Error fetching countries:', error);
      }
    };

    fetchCountries();
  }, []);
  const getCities = async (state: string, country: string) => {
    const raw = {
      country: country,
      state: state,
    };

    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/state/cities',
        requestOptions
      );
      const result = await response.json();
      setSelectedCities(result?.data); // Update selected cities based on fetched data
    } catch (error) {
      console.log('Error fetching cities:', error);
    }
  };
  useEffect(() => {
    if (Rfq_Ppd_Quote_Detail?.productName) {
      Rfq_Ppd_Quote_Detail?.deliveryData?.forEach((item: any) => {
        if (item?.deliveryAddress?.country) {
          const selectedCountryData: any = countries?.find(
            (country) => country.name === item?.deliveryAddress?.country
          );
          setSelectedStates(
            selectedCountryData ? selectedCountryData.states : []
          );
          getCities(
            item?.deliveryAddress?.state,
            item?.deliveryAddress?.country
          );
        }
      });
    }
  }, [Rfq_Ppd_Quote_Detail]);
  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // Plaid logic starts here
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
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
   const PayxExtraBody = buildPayxExtraBody(
      PaXUserId(),
     TransXQuoteDetailData?.TransxInfo?.id,
              TransXQuoteDetailData?.TransxInfo?.fullName,
               'TRANSX',
                 'RFQ',
                  "BUYER",
                   getUserId(),
                 sendamount,
                parseFloat(QuoteDetail?.overallPrice)?.toFixed(2)?.toString(),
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
            receipientId: TransXQuoteDetailData?.TransxInfo?.id,
            receipientName: TransXQuoteDetailData?.TransxInfo?.fullName,
            receipientType: 'TRANSX',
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
            receipientId: TransXQuoteDetailData?.TransxInfo?.id,
            receipientName: TransXQuoteDetailData?.TransxInfo?.fullName,
            receipientType: 'TRANSX',
            image: receiptUrl,
            referenceId: transactionId,
          },
          userType: 'BUYER',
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
      const { data } = await acceptTransxRFQ({
        variables: {
          input: { quoteId: RfqId, rfqId: QuoteId, paymentId: paymentId },
        },
      });
      trackMixpanelEvent(BUYER_RFQGOX_ONGOING_QUOTE_ACCEPTED, {
        quoteId: QuoteDetail?.id,
        status: data?.acceptTransxRFQ?.success,
      });
      if (data?.acceptTransxRFQ?.success) {
        toast.success(data?.acceptTransxRFQ?.message);
        window.localStorage.setItem('rfqTabIndex', '2');
        window.location.href = '/app/rfq';
        setAcceptOpen(false);
      } else {
        toast.error(data?.acceptTransxRFQ?.message);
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
  useEffect(() => {
    if (Rfq_Ppd_Quote_Detail?.isBST) {
      setInitialValues((prev) => ({
        ...prev,

        addressLine1: Rfq_Ppd_Quote_Detail?.pickupAddress?.addressLine1,
        addressLine2: Rfq_Ppd_Quote_Detail?.pickupAddress?.addressLine2,
        country: Rfq_Ppd_Quote_Detail?.pickupAddress?.country,
        state: Rfq_Ppd_Quote_Detail?.pickupAddress?.state,
        zipCode: Rfq_Ppd_Quote_Detail?.pickupAddress?.zipCode,
        city: Rfq_Ppd_Quote_Detail?.pickupAddress?.city,
        deliveryAddress: {
          addressLine1: Rfq_Ppd_Quote_Detail?.deliveryAddress?.addressLine1,
          addressLine2: Rfq_Ppd_Quote_Detail?.deliveryAddress?.addressLine2,
          country: Rfq_Ppd_Quote_Detail?.deliveryAddress?.country,
          state: Rfq_Ppd_Quote_Detail?.deliveryAddress?.state,
          zipCode: Rfq_Ppd_Quote_Detail?.deliveryAddress?.zipCode,
          city: Rfq_Ppd_Quote_Detail?.deliveryAddress?.city,
        },
      }));
    }
  }, [Rfq_Ppd_Quote_Detail]);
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
                    setShoBankConfimation(true);
                    return;
                  } else {
                    setAcceptOpen(true);
                    trackMixpanelEvent(BUYER_RFQ_GOX_ONGOING_QUOTEACCEPT, {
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
                  trackMixpanelEvent(BUYER_RFQ_GOX_ONGOING_QUOTEREJECT, {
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
                          <p className="tit-7">{QuoteId || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mt-1">
                        <div className="col-4">
                          <p className="tit-8">Quote ID</p>
                        </div>
                        <div className="col-8">
                          <p className="tit-7">{RfqId || 'N/A'}</p>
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
                </div>
             <div className='col-lg-8'>

            
                  <div className='container  row mt-2 mb-2'>

<AiMatchBreakdown
  type="gox"
  scores={{
    estimateTimeScore: QuoteDetail?.estimateTimeScore,
    priceScore: QuoteDetail?.priceScore,
    totalScore: QuoteDetail?.totalScore,
    notesScore:QuoteDetail?.notesScore
  }}
/>
                  </div>
                  </div>
              </div>
            </div>
          </div>
          <Formik
            initialValues={initialValues}
            enableReinitialize
            onSubmit={(values) => {
              //
            }}
          >
            {({
              values,
              errors,
              handleBlur,
              setFieldValue,
              touched,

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
                                  {Rfq_Ppd_Quote_Detail?.exceptedAmount ||
                                    'N/A'}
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
                                    {Rfq_Ppd_Quote_Detail?.estimateTime ||
                                      'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                
                  {QuoteDetail?.additionalRequiredProduct && (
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
                                          <label
                                            htmlFor="name "
                                            className="me-4"
                                          >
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
                  )}

                  <>
                    {!Rfq_Ppd_Quote_Detail?.isBST && (
                      <>
                        {TransXQuoteDetailData?.subOrdersData && (
                          <label
                            htmlFor="textarea-input"
                            className="form-big-label mt-5"
                          >
                            Sub Order Details
                          </label>
                        )}
                        {TransXQuoteDetailData?.subOrdersData?.map(
                          (item: any, index: number) => {
                            return (
                              <>
                                {item?.id && (
                                  <SubOrderDetails
                                    subOrderId={item?.id}
                                    productName={item?.item?.name}
                                    pickUpAddress={item?.pickupAddress}
                                    deliveryAddress={item?.deliveryAddress?.[0]}
                                    packagingDetails={item?.packageDimensions}
                                    estimatedDeliveryTime={item?.estimateTime}
                                    overallEstimatedPrice={item?.estimatePrice}
                                  />
                                )}
                              </>
                            );
                          }
                        )}
                      </>
                    )}
                  </>

                  <label
                    htmlFor="textarea-input"
                    className="form-big-label mt-4"
                  >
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
                    {QuoteDetail?.estimatedTime && (
                      <div className="row">
                        <div className="col-lg-5">
                          <div className="w-100">
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100 mt-1">
                                <div className="col-4">
                                  <p className="tit-8">
                                    Overall Estimated Delivery (Days)
                                  </p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {QuoteDetail?.estimatedTime
                                      ? QuoteDetail.estimatedTime
                                      : 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {Rfq_Ppd_Quote_Detail?.isBST && (
                    <SellerShipmentDetail
                      values={values}
                      errors={errors}
                      touched={touched}
                      handleChange={handleChange}
                      setFieldValue={setFieldValue}
                      handleBlur={handleBlur}
                      setInitialValues={setInitialValues}
                      initialValue={initialValues}
                      ID="transx"
                    />
                  )}
                  {Rfq_Ppd_Quote_Detail?.isBST && (
                    <div className="mb-3 mt-3">
                      <label
                        htmlFor="textarea-input"
                        className="form-big-label mb-3"
                      >
                        Package Dimension/Weight
                      </label>
                      {Rfq_Ppd_Quote_Detail?.PackageDimesions?.map(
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
                                  {/* <span className="form-label-required">*</span> */}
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
                                  {/* <span className="form-label-required">*</span> */}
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
                                  {/* <span className="form-label-required">*</span> */}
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
                  )}
                  {!Rfq_Ppd_Quote_Detail?.isBST && (
                    <div className="row">
                      <div className="col-12 col-md-12 col-lg-12 mt-3">
                        <div className="row mb-2">
                          <div className="">
                            <h5 className="mt-5">Delivery Data</h5>
                            <div>
                              {Rfq_Ppd_Quote_Detail?.deliveryData?.map(
                                (data: any, index: number) => (
                                  <div key={index}>
                                    <div className="mb-3">
                                      <input
                                        type="text"
                                        className="form-control"
                                        disabled
                                        id={`addressLine1-${index}`} // Unique ID for each input field
                                        placeholder="Address Line 1"
                                        value={
                                          data.deliveryAddress.addressLine1 ||
                                          ''
                                        }
                                      />
                                    </div>
                                    <div className="mb-3 custom-select-dropdown">
                                      <input
                                        type="text"
                                        className="form-control"
                                        disabled
                                        placeholder="Address Line 2"
                                        value={
                                          data.deliveryAddress.addressLine2 ||
                                          ''
                                        }
                                      />
                                    </div>
                                    <div className="mb-3 custom-select-dropdown">
                                      <select
                                        className="form-control"
                                        disabled
                                        value={
                                          data.deliveryAddress.country || ''
                                        }
                                      >
                                        <option value="">Select Country</option>
                                        {countries?.map((country, idx) => (
                                          <option
                                            key={idx}
                                            value={country.name}
                                          >
                                            {country.name}
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    {/* State Dropdown */}
                                    <div className="mb-3 custom-select-dropdown">
                                      <select
                                        className="form-control"
                                        disabled
                                        value={data.deliveryAddress.state || ''}
                                      >
                                        <option value="">Select State</option>
                                        {selectedStates?.map(
                                          (state: any, idx) => (
                                            <option
                                              key={idx}
                                              value={state?.name}
                                            >
                                              {state?.name}
                                            </option>
                                          )
                                        )}
                                      </select>
                                    </div>

                                    {/* City Dropdown */}
                                    <div className="mb-3">
                                      <select
                                        className="form-control"
                                        disabled
                                        value={data.deliveryAddress.city || ''}
                                      >
                                        <option value="">Select City</option>
                                        {selectedCities?.map(
                                          (city: any, idx) => (
                                            <option key={idx} value={city}>
                                              {city}
                                            </option>
                                          )
                                        )}
                                      </select>
                                    </div>

                                    {/* Zip Code Input */}
                                    <div className="mb-3">
                                      <input
                                        type="text"
                                        className="form-control"
                                        disabled
                                        placeholder="Zip Code"
                                        value={
                                          data.deliveryAddress.zipCode || ''
                                        }
                                      />
                                    </div>
                                    {/* Package Dimensions Inputs */}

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
                                              type="number"
                                              id="length"
                                              className="form-control "
                                              placeholder="L"
                                              disabled
                                              value={
                                                data.PackageDimesions.length ||
                                                ''
                                              }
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
                                              type="number"
                                              id="width"
                                              className="form-control"
                                              placeholder="W"
                                              disabled
                                              value={
                                                data.PackageDimesions.width ||
                                                ''
                                              }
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
                                              type="number"
                                              id="height"
                                              className="form-control"
                                              placeholder="H"
                                              disabled
                                              value={
                                                data.PackageDimesions.height ||
                                                ''
                                              }
                                            />
                                          </div>
                                          <select
                                            className="input-group-text dropdown_small_screen"
                                            id="measurementUnit"
                                            value={
                                              data.PackageDimesions
                                                .measurementUnit || ''
                                            }
                                            disabled
                                          >
                                            <option value="">Select</option>
                                            <option value="centimeter">
                                              CM
                                            </option>
                                            <option value="inch">INCH</option>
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
                                              type="number"
                                              id="weight"
                                              disabled
                                              className="form-control me-2 w-50"
                                              placeholder=""
                                              value={
                                                data.PackageDimesions.weight ||
                                                ''
                                              }
                                            />
                                            <select
                                              className="input-group-text dropdown_small_screen"
                                              id="unit"
                                              value={
                                                data.PackageDimesions.unit || ''
                                              }
                                              disabled
                                            >
                                              <option value="">Select</option>
                                              <option value="ounce">
                                                OUNCE
                                              </option>
                                              <option value="pound">
                                                POUND
                                              </option>
                                              <option value="gram">GRAM</option>
                                              <option value="kilogram">
                                                KG
                                              </option>
                                            </select>
                                          </div>
                                        </div>
                                        <div className="col-lg-6">
                                          <label
                                            htmlFor="boxes"
                                            className="py-2"
                                          >
                                            Number of Boxes
                                          </label>
                                          <input
                                            type="number"
                                            id="boxes"
                                            className="form-control"
                                            disabled
                                            value={
                                              data.PackageDimesions.boxCount ||
                                              ''
                                            }
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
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
                      value={QuoteDetail?.additionalNotes || 'N/A'}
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
              quoteType="transx"
              rfqId={QuoteId}
              onClose={() => setOpen(false)}
              onOpen={() => {
                //
              }}
            />
          )}
          {requestOpen && (
            <Request
              refetch={() => {
                router.back();
              }}
              type="GOXRequest"
              quoteId={RfqId}
              quoteData={TransXQuoteDetailData?.TransxInfo}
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
              // btnName3="Cancel"
              // btnName4="Direct Transfer"
              OrderDetail={Rfq_Ppd_Quote_Detail}
              prefixType="transx"
              ordertype="rfq"
                 setplatformamount={setplatformamount}
              setsendamount={setsendamount}
              setamount={setamount}
              orderAmount={parseFloat(QuoteDetail?.overallPrice).toFixed(2)}
              integrityTracker={false}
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
                setOptionMethod(false);
                setDirectOpen(false);
              }}
              selectedBank={selectedBank}
              setSelectedBank={setSelectedBank}
            />
          )}
        </div>
      </Spinner>
    </>
  );
}
