'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import moment from 'moment';
import { ArrowLeft, Printer, MessageCircle, Building2, CreditCard, CheckCircle2 } from 'lucide-react';
import { QuoteCard, QuoteCardData } from 'apps/buyer/components/new-rfq/quote-card';
import { CenteredLoader } from 'apps/buyer/components';
import { GET_RFQ_QUOTE_DETAIL } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import styles from './page.module.css';
import { toast } from 'react-hot-toast';
import { usePlaidLink } from 'react-plaid-link';
import Cookies from 'js-cookie';

// Import GraphQL queries and mutations
import {
  GET_ONGOING_RFQ_DETAIL,
  GET_LINK_TOKEN,
  FETCH_BANK_LIST,
} from 'apps/buyer/graphql/queries';
import {
  ACCEPT_RFQ,
  STORE_PLAID_CREDENTIALS,
  MAKE_TRANSFER,
  MARK_UNREAD,
  MARK_READ,
} from 'apps/buyer/graphql/mutation';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';

// Import modals
import CancelOpenRfq from 'apps/buyer/components/modal/cancel-rfq-modal';
import Request from 'apps/buyer/components/modal/change-request-modal';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import BankListModal from 'apps/buyer/components/modal/select-bank';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';

// Import animations and utilities
import MovingCard from 'apps/buyer/app/(todo)/nft-minting/page';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { PayxSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST,
  BUYER_RFQ_SELLER_ONGOING_MARKUNREAD,
  BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT,
  BUYER_RFQ_SELLER_ONGOING_QUOTEREJECT,
  BUYER_RFQSELLER_ONGOING_QUOTE_ACCEPTED,
} from 'apps/buyer/constants/mix_panel_constant';
import { buildPayxExtraBody, formatDecimalPrice } from 'apps/buyer/utils/functions';
import { usePathname } from 'next/navigation';

// All steps in order
const allSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  'On Hold',
  'Processing',
  'Ready for Pickup',
  'In Transport',
  'Delivered',
];

// Stage groupings
const stageGroups = {
  communication: ['Accepted', 'Payment Initiated', 'Payment Verified', 'On Hold'],
  delivery: ['Processing', 'Ready for Pickup', 'In Transport', 'Delivered'],
};

/**
 * Maps API response to QuoteCardData format
 */
const mapToQuoteCardData = (rfqData: any, quoteData: any): QuoteCardData => {
  const quote = quoteData || {};
  const rfq = rfqData || {};
  
  // Format address from pickUpAddress
  let address = 'N/A';
  if (quote?.pickUpAddress) {
    const addr = quote.pickUpAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  }
  
  // Calculate AI match score
  const aiMatch = quote?.totalScore ? Math.round(quote.totalScore) : 0;
  
  return {
    id: quote?.id || rfq?.id || '',
    productName: quote?.productName || rfq?.productName || 'N/A',
    productImage: quote?.productImage || rfq?.productImage || '',
    sellerName: quote?.sellerName || rfq?.sellerName || 'N/A',
    sellerImage: quote?.sellerImage?.image || '',
    isVerified: false, // Not available in current query
    rating: 0, // Not available in current query
    address: address,
    aiMatch: aiMatch,
    estimatedDays: quote?.estimateTime ? Number(quote.estimateTime) : 0,
    productQuotePrice: quote?.productQuotePrice ? Number(quote.productQuotePrice) : 0,
    overallInvoiceAmount: quote?.overallPrice ? Number(quote.overallPrice) : 0,
    currency: '$',
    hsCode: quote?.HSNCode || rfq?.HSNCode || 'N/A',
    category: quote?.category?.name || rfq?.category?.name || 'N/A',
    subCategory: quote?.subCategory?.name || rfq?.subCategory?.name || 'N/A',
    isHighlighted: quote?.newQuote || quote?.quoteUpdated || false,
  };
};

export default function QuoteDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  
  // State variables from source file
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [isComponentVisible, setIsComponentVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [bankListOpen, setBankListOpen] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [existingModal, setExistingModal] = useState(false);
  const [PoIDData, setPoIdData] = useState('');
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);
  const [transferLoader, setTranferLoader] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [SecondaryList, setSecondaryList] = useState<any>([]);
  const [showRedirectButton, setShowRedirectButton] = useState(false);
  const [isCardMove, setCardMove] = useState(true);
  const [showNFTCard, setShowNFTCard] = useState(false);
  const [apiSuccess, setApiSuccess] = useState(false);
  const [sendamount, setsendamount] = useState('');
  const [platformfeeamount, setplatformamount] = useState('');
  const [amount, setamount] = useState('');
  const [payxResponse, setPayxResponse] = useState<any>([]);
  
  const quoteId = params.id;
  const rfqId = searchParams?.get('rfqId') || '';
  const rfqType = 'Open'; // Based on the page context
  
  // Mutations
  const [markQuoteUnread] = useMutation(MARK_UNREAD);
  const [markQuoteRead] = useMutation(MARK_READ);
  const [acceptRFQ] = useMutation(ACCEPT_RFQ);
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' },
  });
  const [makeTransfer] = useMutation(MAKE_TRANSFER, {
    context: { clientName: 'plaid' },
  });
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  
  let toastId: any;
  
  // Socket hook
  useSocketHook(pathName);
  
  // Helper functions
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
  
  const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';
    return PayxId;
  };
  
  // Fetch RFQ and Quote details
  const { data, loading: dataLoader, error } = useQuery(GET_RFQ_QUOTE_DETAIL, {
    variables: {
      input: {
        quoteId: quoteId || null,
        rfqId: rfqId || null,
        rfqType: rfqType || null,
      },
    },
    skip: !quoteId && !rfqId,
    fetchPolicy: 'network-only',
  });
  
  // Also fetch using GET_ONGOING_RFQ_DETAIL for compatibility
  const { loading: ongoingLoader, data: ongoingData } = useQuery(GET_ONGOING_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: rfqId || quoteId,
        rfqType: 'Open',
        quoteId: quoteId || rfqId,
      },
    },
    skip: !quoteId && !rfqId,
  });
  
  const rfqData = data?.getRFQDetails?.data || ongoingData?.getRFQDetails?.data;
  const quoteData = rfqData?.quote;
  const Rfq_Quote_Detail = rfqData;
  const QuoteDetail = quoteData;
  
  // Bank list query
  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' },
  });
  
  // Link token query
  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'BUYER',
    },
    context: { clientName: 'plaid' },
  });
  
  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);
  
  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts?.length)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);
  
  // Plaid configuration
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
  
  // PayX Extra Body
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
    'BUYER',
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
    if (PayxOpen && QuoteDetail) {
      const cleanup = PayxSocketListeners(
        socket,
        rfqId || quoteId,
        quoteId || rfqId,
        QuoteDetail?.trackerData?.trackerCost
          ? (
              parseFloat(QuoteDetail?.trackerData?.trackerCost) +
              parseFloat(QuoteDetail?.overallPrice)
            ).toFixed(2)
          : parseFloat(QuoteDetail?.overallPrice).toFixed(2),
        moment(Rfq_Quote_Detail?.createdAt)
          .local()
          .format('YYYY-MM-DD')
          .toString(),
        PayxExtraBody,
        setPayxResponse
      );
      return cleanup;
    }
  }, [socket, PayxOpen, QuoteDetail, Rfq_Quote_Detail]);
  
  // Transfer API calls
  const makeTransferApiCall = async () => {
    if (!QuoteDetail || !selectedBank) return;
    
    if (selectedBank?.balances?.available < QuoteDetail?.overallPrice) {
      toast.error('Insufficient Funds!');
      return;
    }
    toastId = toast.loading('Payment Initiated');
    setIsComponentVisible(true);
    setTranferLoader(true);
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
    if (!QuoteDetail) return;
    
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
            amount: QuoteDetail?.trackerData?.trackerCost
              ? (
                  parseFloat(QuoteDetail?.trackerData?.trackerCost) +
                  parseFloat(QuoteDetail?.overallPrice)
                ).toFixed(2)
              : parseFloat(QuoteDetail?.overallPrice).toFixed(2),
            quoteId: QuoteDetail?.id,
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
        setTimeout(() => {
          acceptRFQHandler(data?.createPayment?.paymentId);
          setTranferLoader(false);
        }, 6000);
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
  
  // Accept RFQ Handler
  const acceptRFQHandler = async (paymentId: any) => {
    if (!QuoteDetail) return;
    
    setLoading(true);
    try {
      const { data } = await acceptRFQ({
        variables: {
          input: {
            paymentId,
            quoteId: QuoteDetail?.id,
            rfqType: 'Open',
            rfqId: rfqId || quoteId,
          },
        },
      });
      
      // Remove Google Translate if present
      // @ts-ignore
      if (window.google && window.google.translate) {
        // @ts-ignore
        delete window.google.translate;
      }
      const element = document?.getElementById('google-translate-script');
      if (element) element.remove();
      
      // Track event
      trackMixpanelEvent(BUYER_RFQSELLER_ONGOING_QUOTE_ACCEPTED, {
        quoteId: QuoteDetail?.id,
        status: data?.acceptRFQ?.success,
        type: 'open',
      });
      
      if (data?.acceptRFQ?.success) {
        setLoading(false);
        setPoIdData(data?.acceptRFQ?.data?.sellerPoId);
        setShowRedirectButton(true);
        setIsComponentVisible(true);
        
        // Animation handling
        setCardMove(false);
        setApiSuccess(true);
        
        window.localStorage.setItem('rfqTabIndex', '2');
        refetchBankList();
      } else {
        toast.error(data?.acceptRFQ?.message);
        setIsComponentVisible(false);
      }
      setLoading(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message);
      setLoading(false);
    }
    toast.dismiss(toastId);
    setTranferLoader(false);
  };
  
  const redirectToRFQ = () => {
    window.location.href = `/app/rfq`;
    setShowRedirectButton(false);
  };
  
  // Mark as Unread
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
  
  // Mark as Read
  const MarkQuoteRead = async () => {
    if (!QuoteDetail) return;
    
    try {
      const { data } = await markQuoteRead({
        variables: {
          input: {
            quoteId: QuoteDetail?.id,
          },
        },
      });
      if (data?.markQuoteRead?.success) {
        toast.success(data?.markQuoteRead?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };
  
  useEffect(() => {
    if (QuoteDetail?.newQuote) {
      MarkQuoteRead();
    }
  }, [QuoteDetail]);
  
  // Map to QuoteCardData
  const quoteCardData = useMemo(() => {
    if (!rfqData || !quoteData) return null;
    return mapToQuoteCardData(rfqData, quoteData);
  }, [rfqData, quoteData]);
  
  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return moment(dateString).local().format('D-MMM-YY, HH:mm');
  };
  
  // Format pickup address
  const formatPickupAddress = (pickUpAddress: any) => {
    if (!pickUpAddress) return null;
    const parts = [
      pickUpAddress.addressLine1,
      pickUpAddress.addressLine2,
      pickUpAddress.city,
      pickUpAddress.state,
      pickUpAddress.country,
      pickUpAddress.zipCode
    ].filter(Boolean);
    return parts.length > 0 ? parts : null;
  };
  
  // Calculate current step index
  const currentStatus = 'Accepted'; // This should come from API if available
  const currentStepIndex = allSteps.findIndex(step => step === currentStatus);
  const isStepCompleted = (index: number) => index <= currentStepIndex;
  const isStepActive = (index: number) => index === currentStepIndex;
  
  // Calculate payment breakdown
  const paymentBreakdown = useMemo(() => {
    if (!quoteData) return null;
    
    const itemSubtotal = quoteData.productQuotePrice ? Number(quoteData.productQuotePrice) : 0;
    const platformCharge = quoteData.overallPrice ? (Number(quoteData.overallPrice) - itemSubtotal) : 0;
    const trackerCost = quoteData.trackerData?.trackerCost ? Number(quoteData.trackerData.trackerCost) : 0;
    const subTotal = itemSubtotal + platformCharge + trackerCost;
    const total = quoteData.overallPrice ? Number(quoteData.overallPrice) : subTotal;
    
    return {
      itemSubtotal,
      platformCharge,
      tracker: trackerCost > 0 ? trackerCost : null,
      subTotal,
      total,
      currency: 'USD',
    };
  }, [quoteData]);
  
  if (dataLoader || ongoingLoader) {
    return (
      <div className={styles.container}>
        <CenteredLoader message="Loading quote details..." />
      </div>
    );
  }
  
  if (error || !rfqData) {
    return (
      <div className={styles.container}>
        <div className={styles.inner}>
          <div className={styles.errorMessage}>
            <p>Error loading quote details. Please try again.</p>
            <button onClick={() => router.back()} className={styles.backButton}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  const pickupAddressLines = formatPickupAddress(quoteData?.pickUpAddress);
  
  return (
    <>
      <div className={styles.container}>
        <div className={styles.inner}>
          {/* Header Section */}
          <div className={styles.header}>
            <div className={styles.headerLeft}>
              <button
                onClick={() => router.back()}
                className={styles.backButton}
                aria-label="Go back"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className={styles.pageTitle}>
                {rfqData?.productName || 'RFQ Details'}
              </h1>
            </div>
          </div>
          
          {/* Status and Action Bar */}
          <div className={styles.statusBar}>
            <div className={styles.statusButtons}>
              <button className={`${styles.statusButton} ${styles.statusButtonActive}`}>
                Active
              </button>
              <button className={styles.statusButton}>Open RFQ</button>
              <button className={styles.statusButton}>For Seller</button>
              {quoteData?.totalScore && (
                <button className={styles.statusButton}>
                  <span className={styles.aiIcon}>AI</span>
                  {Math.round(quoteData.totalScore)}% AI Match
                </button>
              )}
              <button className={`${styles.statusButton} ${styles.messageButton}`}>
                <MessageCircle size={16} />
                <span className={styles.messageBadge}>02</span>
                02 Message
              </button>
              {quoteData?.furtherNegotiationPossible && (
                <button 
                  className={styles.statusButton}
                  onClick={() => {
                    setRequestOpen(true);
                    trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST, {
                      quoteId: QuoteDetail?.id,
                      rfqType: 'open',
                    });
                  }}
                  disabled={transferLoader}
                >
                  Change Request
                </button>
              )}
              <button className={styles.statusButton} aria-label="Print">
                <Printer size={16} />
              </button>
            </div>
            <div className={styles.actionButtons}>
              <button 
                className={`${styles.actionButton} ${styles.acceptButton}`}
                onClick={() => {
                  if (!Rfq_Quote_Detail?.isBankAdded) {
                    const UserId = getUserId();
                    const returnPath = {
                      path: window.location.pathname,
                      userId: UserId,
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
                      rfqType: 'open',
                    });
                  }
                }}
                disabled={transferLoader}
              >
                Accept
              </button>
              <button 
                className={`${styles.actionButton} ${styles.rejectButton}`}
                onClick={() => {
                  setOpen(true);
                  trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEREJECT, {
                    quoteId: QuoteDetail?.id,
                    rfqType: 'open',
                  });
                }}
                disabled={transferLoader}
              >
                Reject
              </button>
              {/* <button
                className={styles.statusButton}
                onClick={() => {
                  MarkQuoteUnread(QuoteDetail?.id);
                  trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_MARKUNREAD, {
                    quoteId: QuoteDetail?.id,
                    rfqType: 'open',
                  });
                }}
              >
                Mark Unread
              </button> */}
            </div>
          </div>
          
          {/* Payment Completion Section */}
          <div className={styles.paymentSection}>
            <div className={styles.paymentHeader}>
              <h2 className={styles.paymentTitle}>Complete your payment</h2>
              <div className={styles.currentOwner}>
                <span className={styles.ownerLabel}>Current Owner - You</span>
              </div>
            </div>
            
            {/* Progress Tracker - Horizontal Stepper */}
            <div className={styles.progressTracker}>
              <div className={styles.stageLabels}>
                <div className={styles.stageLabel}>Communication Stage</div>
                <div className={styles.stageLabel}>Delivery Stage</div>
              </div>
              <div className={styles.stepperContainer}>
                <div className={styles.stepperLine}>
                  <div 
                    className={styles.stepperLineFill}
                    style={{ 
                      width: currentStepIndex >= 0 
                        ? `${((currentStepIndex + 0.5) / (allSteps.length - 1)) * 100}%` 
                        : '0%'
                    }}
                  ></div>
                </div>
                <div className={styles.stepperSteps}>
                  {allSteps.map((step, index) => {
                    const completed = isStepCompleted(index);
                    const active = isStepActive(index);
                    
                    return (
                      <div key={step} className={styles.stepperStep}>
                        <div 
                          className={`${styles.stepMarker} ${
                            completed || active ? styles.stepMarkerActive : styles.stepMarkerInactive
                          }`}
                        ></div>
                        <span 
                          className={`${styles.stepLabel} ${
                            completed || active ? styles.stepLabelActive : styles.stepLabelInactive
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <p className={styles.paymentInstruction}>
              Let's process your payment to move to the next step.
            </p>
            
            {/* Payment Content - Two Columns */}
            {paymentBreakdown && (
              <div className={styles.paymentContent}>
                {/* Left Panel: Price Breakdown */}
                <div className={styles.priceBreakdown}>
                  <h3 className={styles.panelTitle}>Price Breakdown</h3>
                  <div className={styles.priceList}>
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>Item subtotal:</span>
                      <span className={styles.priceValue}>
                        {paymentBreakdown.currency} {paymentBreakdown.itemSubtotal.toFixed(2)}
                      </span>
                    </div>
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>Platform change:</span>
                      <span className={styles.priceValue}>
                        {paymentBreakdown.currency} {paymentBreakdown.platformCharge.toFixed(2)}
                      </span>
                    </div>
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>Tracker:</span>
                      <span className={styles.priceValue}>
                        {paymentBreakdown.tracker ? `${paymentBreakdown.currency} ${paymentBreakdown.tracker.toFixed(2)}` : '--'}
                      </span>
                    </div>
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>SubTotal:</span>
                      <span className={styles.priceValue}>
                        {paymentBreakdown.currency} {paymentBreakdown.subTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className={styles.totalAmount}>
                    <span className={styles.totalLabel}>Total</span>
                    <span className={styles.totalValue}>
                      {paymentBreakdown.currency} {paymentBreakdown.total.toFixed(2)}
                    </span>
                  </div>
                </div>
                
                {/* Right Panel: Payment Mode Selection - Hidden in UI but logic available */}
                <div className={styles.paymentMode}>
                  <h3 className={styles.panelTitle}>Select Payment Mode</h3>
                  
                  <div className={styles.paymentOptions}>
                    <label className={styles.paymentOption}>
                      <input
                        type="radio"
                        name="paymentMode"
                        value="bank"
                        defaultChecked
                        className={styles.radioInput}
                      />
                      <Building2 size={20} className={styles.optionIcon} />
                      <span>Direct Bank Transfer</span>
                    </label>
                    
                    <label className={styles.paymentOption}>
                      <input
                        type="radio"
                        name="paymentMode"
                        value="payx"
                        className={styles.radioInput}
                      />
                      <CreditCard size={20} className={styles.optionIcon} />
                      <span>PayX</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Quote Card */}
          {quoteCardData && (
            <div className={styles.quoteCardWrapper}>
              <QuoteCard quote={quoteCardData} />
            </div>
          )}
          
          {/* RFQ and Quote Summary Card */}
          <div className={styles.summaryCard}>
            <div className={styles.summaryGrid}>
              <div className={styles.summaryColumn}>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>RFQ ID</span>
                  <span className={styles.summaryValue}>{rfqData?.id?.slice(-6) || 'N/A'}</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Quote ID</span>
                  <span className={styles.summaryValue}>{quoteData?.id?.slice(-6) || 'N/A'}</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Product Name</span>
                  <span className={styles.summaryValue}>{rfqData?.productName || 'N/A'}</span>
                </div>
              </div>
              <div className={styles.summaryColumn}>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>RFQ Raised Date</span>
                  <span className={styles.summaryValue}>{formatDate(rfqData?.createdAt)}</span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Qty for Quote</span>
                  <span className={styles.summaryValue}>
                    {rfqData?.quantity || 'N/A'} {rfqData?.unit || ''}
                  </span>
                </div>
                <div className={styles.summaryItem}>
                  <span className={styles.summaryLabel}>Integrity Tracker required?</span>
                  <span className={styles.summaryValue}>
                    {rfqData?.integrityTracker ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Combined Details Card */}
          <div className={styles.combinedDetailsCard}>
            {/* Top Section: Quote Details and Pickup Address */}
            <div className={styles.detailsTopSection}>
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionTitle}>Quote Details</div>
                <div className={styles.subSectionContent}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Product Quote Price ($)</span>
                    <span className={styles.detailValue}>
                      {quoteData?.productQuotePrice ? Number(quoteData.productQuotePrice).toFixed(2) : 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Overall Estimated Invoice amount ($)</span>
                    <span className={styles.detailValue}>
                      {quoteData?.overallPrice ? Number(quoteData.overallPrice).toFixed(2) : 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Estimated Preparation Time (Days)</span>
                    <span className={styles.detailValue}>
                      {quoteData?.estimateTime || rfqData?.estimateTime || 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Related Products</span>
                    <span className={`${styles.detailValue} ${styles.linkValue}`}>
                      {quoteData?.productName || rfqData?.productName || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionTitle}>Pickup Address</div>
                <div className={styles.subSectionContent}>
                  {pickupAddressLines ? (
                    <div className={styles.addressBlock}>
                      {pickupAddressLines.map((line, index) => (
                        <p key={index} className={styles.addressLine}>{line}</p>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.addressBlock}>
                      <p className={styles.addressLine}>N/A</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Bottom Section: Package Dimension/Weight and Tracker Requirement */}
            <div className={styles.detailsBottomSection}>
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionTitle}>Package dimension/weight</div>
                <div className={styles.subSectionContent}>
                  {quoteData?.packageDimensions ? (
                    <>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Length</span>
                        <span className={styles.detailValue}>
                          {quoteData?.packageDimensions?.[0]?.length} {quoteData?.packageDimensions?.[0]?.measurementUnit}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Width</span>
                        <span className={styles.detailValue}>
                          {quoteData?.packageDimensions?.[0]?.width} {quoteData?.packageDimensions?.[0]?.measurementUnit}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Height</span>
                        <span className={styles.detailValue}>
                          {quoteData?.packageDimensions?.[0]?.height} {quoteData?.packageDimensions?.[0]?.measurementUnit}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Weight (Per Box)</span>
                        <span className={styles.detailValue}>
                          {quoteData?.packageDimensions?.[0]?.weight} {quoteData?.packageDimensions?.[0]?.unit}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>No. of Boxes</span>
                        <span className={styles.detailValue}>
                          {quoteData?.packageDimensions?.[0]?.boxCount || 'N/A'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className={styles.detailItem}>
                      <span className={styles.detailValue}>N/A</span>
                    </div>
                  )}
                </div>
              </div>
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionTitle}>Tracker Requirement</div>
                <div className={styles.subSectionContent}>
                  {quoteData?.trackerData ? (
                    <>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>No of Pallets</span>
                        <span className={styles.detailValue}>
                          {quoteData.trackerData.pallets || 'N/A'}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Boxes/Pallet</span>
                        <span className={styles.detailValue}>
                          {quoteData.trackerData.boxesPerPallet || 'N/A'}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Tracker/Pallet</span>
                        <span className={styles.detailValue}>
                          {quoteData.trackerData.trackerPerPallet || 'N/A'}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Trackers Required</span>
                        <span className={styles.detailValue}>
                          {quoteData.trackerData.trackerRequired || 'N/A'}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Total Cost $</span>
                        <span className={styles.detailValue}>
                          {quoteData.trackerData.trackerCost ? `$${Number(quoteData.trackerData.trackerCost).toFixed(2)}` : 'N/A'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className={styles.detailItem}>
                      <span className={styles.detailValue}>N/A</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          {/* Additional Notes Section */}
          <div className={styles.notesSection}>
            <div className={styles.sectionTitle}>Additional Notes</div>
            <div className={styles.notesContent}>
              <p className={styles.notesText}>
                {quoteData?.additionalNotes || rfqData?.additionalNotes || 'No additional notes available.'}
              </p>
              <p className={styles.negotiationText}>Further Negotiation Possible</p>
              <span>
                {quoteData?.furtherNegotiationPossible ? 'Yes' : 'No'}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modals */}
      {open && (
        <CancelOpenRfq
          quoteId={QuoteDetail?.id}
          refetch={() => {
            router.back();
          }}
          type="reject"
          quoteType="Open"
          rfqId={rfqId || quoteId}
          rfqType="Invited"
          onClose={() => setOpen(false)}
        />
      )}
      
      {requestOpen && (
        <Request
          refetch={() => {
            router.back();
          }}
          quoteData={QuoteDetail}
          quoteId={QuoteDetail?.id}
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
          OrderDetail={Rfq_Quote_Detail}
          prefixType="seller"
          ordertype="rfq"
          onClose={() => {
            setOptionMethod(false);
            setAcceptOpen(false);
          }}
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
          integrityTracker={Rfq_Quote_Detail?.integrityTracker}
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
      
      {showBankConfirmation && (
        <BankConfirmationModal
          onClose={() => setShoBankConfimation(false)}
        />
      )}
      
      {DirectOpen && (
        <DirectBankModal
          onClose={() => {
            setDirectOpen(false);
            setOptionMethod(false);
          }}
          country={Rfq_Quote_Detail?.country}
          onSubmit={makeDirectTransferApiCall}
        />
      )}
      
      {/* Animation Component */}
      {isComponentVisible && (
        <MovingCard
          PoIDData={PoIDData}
          showNFTCard={showNFTCard}
          OngoingInviteDetail={Rfq_Quote_Detail}
          isCardMove={isCardMove}
          countdown={countdown}
          showRedirectButton={showRedirectButton}
          redirectToRFQ={redirectToRFQ}
          setCountdown={setCountdown}
          apiSuccess={apiSuccess}
          setShowNFTCard={setShowNFTCard}
        />
      )}
    </>
  );
}
