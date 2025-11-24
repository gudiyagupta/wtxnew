'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import moment from 'moment';
import { ArrowLeft, Printer, MessageCircle, MoreVertical } from 'lucide-react';
import {
  QuoteCard,
  QuoteCardData,
} from 'apps/buyer/components/new-rfq/quote-card';
import { CenteredLoader } from 'apps/buyer/components';
import { GET_RFQ_QUOTE_DETAIL, SELECT_PAYMENT_CLICK, UNSELECT_PAYMENT_CLICK } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import PaymentSection from 'apps/buyer/components/rfq-components/payment-section';
import RFQDetailsSection from 'apps/buyer/components/rfq-components/rfq-details-section';
import styles from './page.module.css';
import rfqStyles from 'apps/buyer/components/rfq-components/new-rfq.module.css';
import { toast } from 'react-hot-toast';
import Cookies from 'js-cookie';

// Import GraphQL queries and mutations
import {
  ACCEPT_RFQ,
  STORE_PLAID_CREDENTIALS,
  MARK_UNREAD,
  MARK_READ,
} from 'apps/buyer/graphql/mutation';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';

// Import modals
import CancelOpenRfq from 'apps/buyer/components/modal/cancel-rfq-modal';
import Request from 'apps/buyer/components/modal/change-request-modal';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import UploadReceiptModal from 'apps/buyer/components/modal/upload-receipt-modal';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';

// Import animations and utilities
import MovingCard from 'apps/buyer/app/(todo)/nft-minting/page';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { PayxSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST,
  BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT,
  BUYER_RFQ_SELLER_ONGOING_QUOTEREJECT,
  BUYER_RFQSELLER_ONGOING_QUOTE_ACCEPTED,
} from 'apps/buyer/constants/mix_panel_constant';
import { buildPayxExtraBody } from 'apps/buyer/utils/functions';
import { usePathname } from 'next/navigation';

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
      addr.zipCode,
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
    isSelectedForPayment: rfq?.isSelectedForPayment || false,
    aiMatch: aiMatch,
    estimatedDays: quote?.estimateTime ? Number(quote.estimateTime) : 0,
    productQuotePrice: quote?.productQuotePrice
      ? Number(quote.productQuotePrice)
      : 0,
    overallInvoiceAmount: quote?.overallPrice ? Number(quote.overallPrice) : 0,
    currency: '$',
    hsCode: quote?.HSNCode || rfq?.HSNCode || 'N/A',
    category: quote?.category?.name || rfq?.category?.name || 'N/A',
    subCategory: quote?.subCategory?.name || rfq?.subCategory?.name || 'N/A',
    isHighlighted: quote?.newQuote || quote?.quoteUpdated || false,
  };
};

export default function QuoteDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  // State variables from source file
  const [open, setOpen] = useState(false);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [isComponentVisible, setIsComponentVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [showAcceptConfirmation, setShowAcceptConfirmation] = useState(false);
  const [PoIDData, setPoIdData] = useState('');
  const [transferLoader, setTranferLoader] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showRedirectButton, setShowRedirectButton] = useState(false);
  const [isCardMove, setCardMove] = useState(true);
  const [showNFTCard, setShowNFTCard] = useState(false);
  const [apiSuccess, setApiSuccess] = useState(false);
  const [sendamount, setsendamount] = useState('');
  const [platformfeeamount, setplatformamount] = useState('');
  const [payxResponse, setPayxResponse] = useState<any>([]);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<'bank' | 'payx'>('bank');
  const [showUploadReceiptModal, setShowUploadReceiptModal] = useState(false);

  const quoteId = params.id;
  const rfqId = searchParams?.get('rfqId') || '';
  const rfqType = 'Open'; // Based on the page context

  // Mutations
  const [markQuoteUnread] = useMutation(MARK_UNREAD);
  const [markQuoteRead] = useMutation(MARK_READ);
  const [acceptRFQ] = useMutation(ACCEPT_RFQ);
  const [selectPayment] = useMutation(SELECT_PAYMENT_CLICK);
  const [unselectPayment] = useMutation(UNSELECT_PAYMENT_CLICK);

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
  const {
    data,
    loading: dataLoader,
    error,
    refetch: refetchRFQDetails,
  } = useQuery(GET_RFQ_QUOTE_DETAIL, {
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

  const rfqData = data?.getRFQDetails?.data;
  const quoteData = rfqData?.quote;
  const Rfq_Quote_Detail = rfqData;
  const QuoteDetail = quoteData;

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
        
        quoteId,
        rfqId,
      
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
      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
  }, [socket, PayxOpen, QuoteDetail, Rfq_Quote_Detail]);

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

        // window.localStorage.setItem('rfqTabIndex', '2');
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
    // window.location.href = `/app/rfq`;
    setShowRedirectButton(false);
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

  // Unselect Payment Handler
  const handleUnselectPayment = async () => {
    if (!QuoteDetail) return;

    setLoading(true);
    try {
      const { data } = await unselectPayment({
        variables: {
          input: {
            quoteId: QuoteDetail?.id,
          },
        },
      });

      if (data?.unSelectQuoteForPayment?.success) {
        toast.success(data?.unSelectQuoteForPayment?.message);
        // Refetch the API
        await refetchRFQDetails();
      } else {
        toast.error(data?.unSelectQuoteForPayment?.message || 'Failed to unselect quote for payment');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to unselect quote for payment');
    } finally {
      setLoading(false);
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
    const cardData = mapToQuoteCardData(rfqData, quoteData);
    return {
      ...cardData,
      isSelectedForPayment: rfqData?.isSelectedForPayment || false,
    };
  }, [rfqData, quoteData]);

  if (dataLoader) {
    return (
      <div className={styles.container}>
        <CenteredLoader />
      </div>
    );
  }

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
            <div>
            {rfqData?.isSelectedForPayment ? (
                <button
                  onClick={handleUnselectPayment}
                  className={styles.moreButton}
                  aria-label="Unselect payment"
                  disabled={loading}
                >
                  <MoreVertical size={20} />
                </button>
              ) : null}
              </div>
          </div>

          {showAcceptConfirmation && (
            <div className={rfqStyles.acceptConfirmationBanner}>
              <p className={rfqStyles.confirmationMessage}>
                Are you sure you want to accept this quotation?
              </p>
              <div className={rfqStyles.confirmationButtons}>
                <button
                  className={rfqStyles.confirmationNoButton}
                  onClick={() => setShowAcceptConfirmation(false)}
                  disabled={loading}
                >
                  Not Now
                </button>
                <button
                  className={rfqStyles.confirmationYesButton}
                  onClick={async () => {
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
                    } else {
                      setAcceptOpen(true);
                      trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT, {
                        quoteId: QuoteDetail?.id,
                        rfqType: 'open',
                      });
                    }
                    setShowAcceptConfirmation(false);
                    setLoading(true);
                    
                    try {
                      // Call select payment mutation
                      const { data: selectData } = await selectPayment({
                        variables: {
                          input: {
                            quoteId: QuoteDetail?.id,
                         
                          },
                        },
                      });

                      if (selectData?.selectQuoteForPayment?.success) {
                        toast.success(selectData?.selectQuoteForPayment?.message );
                        // Refetch the API
                        await refetchRFQDetails();
                        
                      
                      } else {
                        toast.error(selectData?.selectQuoteForPayment?.message || 'Failed to select quote for payment');
                      }
                    } catch (err: any) {
                      console.error(err);
                      toast.error(err.message || 'Failed to select quote for payment');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Yes'}
                </button>
              </div>
            </div>
          )}

          {/* Status and Action Bar */}
          <div className={styles.statusBar}>
            <div className={styles.statusButtons}>
              <button
                className={`${styles.statusButton} ${styles.statusButtonActive}`}
              >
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
              <button
                className={`${styles.statusButton} ${styles.messageButton}`}
              >
                <MessageCircle size={16} />
                <span className={styles.messageBadge}>02</span>
                02 Message
              </button>
              {quoteData?.furtherNegotiationPossible &&
                !rfqData?.isSelectedForPayment && (
                  <button
                    className={styles.statusButton}
                    onClick={() => {
                      setRequestOpen(true);
                      trackMixpanelEvent(
                        BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST,
                        {
                          quoteId: QuoteDetail?.id,
                          rfqType: 'open',
                        }
                      );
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
              {!rfqData?.isSelectedForPayment && (
                <button
                  className={`${styles.actionButton} ${styles.acceptButton}`}
                  onClick={() => {
                    setShowAcceptConfirmation(true);
                    trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT, {
                      quoteId: QuoteDetail?.id,
                      rfqType: 'open',
                    });
                  }}
                  disabled={transferLoader}
                >
                  Accept
                </button>
              )}

              {!rfqData?.isSelectedForPayment && (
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
              )}
            </div>
          </div>

          {/* Payment Completion Section */}
          {rfqData?.isSelectedForPayment  && (
            <PaymentSection
             
             
              
              onPaymentModeChange={(mode) => setSelectedPaymentMode(mode)}
              selectedPaymentMode={selectedPaymentMode}
              onPayClick={(paymentMode: 'bank' | 'payx') => {
              
               
                  if (paymentMode === 'bank') {
                  
                    setShowUploadReceiptModal(true);
                  } else if (paymentMode === 'payx') {
                   
                    setPAyxOpen(true);
                  }
                }
              }
              // API integration props
              orderId={QuoteDetail?.id}
              rfqId={rfqId || quoteId}
              rfqType={rfqType || 'Open'}
              orderAmount={
                QuoteDetail?.trackerData?.trackerCost && Rfq_Quote_Detail?.integrityTracker
                  ? parseFloat(QuoteDetail?.trackerData?.trackerCost) +
                    parseFloat(QuoteDetail?.overallPrice || '0')
                  : parseFloat(QuoteDetail?.overallPrice || '0')
              }
              trackerCost={QuoteDetail?.trackerData?.trackerCost 
                ? parseFloat(QuoteDetail?.trackerData?.trackerCost) 
                : undefined}
              trackerNumber={QuoteDetail?.trackerData?.trackerRequired}
              integrityTracker={Rfq_Quote_Detail?.integrityTracker}
              country={Rfq_Quote_Detail?.country}
              setsendamount={setsendamount}
              setplatformamount={setplatformamount}
              poId={PoIDData || Rfq_Quote_Detail?.poId}
              onStatusUpdate={() => {
                // Refetch RFQ details after status update
                refetchRFQDetails();
              }}
            />
          )}

          {/* Quote Card */}
          {quoteCardData && (
            <div className={styles.quoteCardWrapper}>
              <QuoteCard 
                quote={quoteCardData} 
                handlequoteclick={(quote: any) => {
                  router.push(`/app/new-rfq/ongoing-rfq/open/${quote.id}?rfqId=${rfqId || quoteId}`);
                }}
                onPayClick={() => {
                  router.push(`/app/new-rfq/ongoing-rfq/open/${quoteCardData.id}?rfqId=${rfqId || quoteId}`);
                }}
                showpay={false}
              />
            </div>
          )}

          {/* RFQ Details Section - Summary, Combined Details, and Additional Notes */}
          <RFQDetailsSection rfqData={rfqData} quoteData={quoteData} />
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
          successHandler={() => {}}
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
          acceptOrder={(transactionId: string) =>
            acceptRFQHandler(transactionId)
          }
          setIsComponentVisible={setIsComponentVisible}
          animation={true}
        />
      )}

      {showBankConfirmation && (
        <BankConfirmationModal onClose={() => setShoBankConfimation(false)} />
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

      {showUploadReceiptModal && (
        <UploadReceiptModal
          onClose={() => {
            setShowUploadReceiptModal(false);
          }}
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
