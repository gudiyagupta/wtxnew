'use client';

import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import moment from 'moment';
import { ArrowLeft, MoreVertical, RefreshCw } from 'lucide-react';
import printIcon from 'apps/buyer/assets/print-icon.png';
import { motion } from 'framer-motion';
import {
  QuoteCard,
  QuoteCardData,
} from 'apps/buyer/components/new-rfq/new-rfq-card/quote-card';
import { QuoteCardSkeleton } from 'apps/buyer/components/new-rfq/new-rfq-card/quote-card-skeleton';
import {
  PageHeaderSkeleton,
  DetailCardSkeleton,
  SkeletonBone,
  PayxBankAccountRequiredModal,
} from '@wtx/shared/ui';
import { pageEnterVariants } from 'apps/buyer/utils/motionVariants';
import { GET_RFQ_QUOTE_DETAIL, GET_TRANSX_RFQ_DETAIL, GET_PPDRFQ_DETAILS, SELECT_PAYMENT_CLICK, UNSELECT_PAYMENT_CLICK, FETCH_PAYMENT_DETAILS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import PaymentSection from 'apps/buyer/components/rfq-components/payment-section';
import RFQStatusTracker from 'apps/buyer/components/rfq-components/rfq-status-tracker';
import RFQDetailsSection from 'apps/buyer/components/rfq-components/rfq-details-section';
import ChangeRequestSection from 'apps/buyer/components/rfq-components/change-request-section';
import { GET_CURRENT_ORDER_STATUS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import styles from './page.module.css';
import { toast } from 'react-hot-toast';
import Cookies from 'js-cookie';

// Import GraphQL queries and mutations
import {
  ACCEPT_RFQ,
  ACCEPT_TRANSX_RFQ,
  ACCEPT_PPD_RFQ,
  MARK_UNREAD,
  MARK_READ,
} from 'apps/buyer/graphql/mutation';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import { LOGIN_PAYX_USER, VERIFY_PAYX_TOKEN } from 'apps/buyer/graphql/mutation/payx';

// Import modals
import CancelOpenRfq from 'apps/buyer/components/modal/cancel-rfq-modal';
import PayxConfirmationModal from 'apps/buyer/components/modal/payx-confirmation';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import UploadReceiptModal from 'apps/buyer/components/modal/upload-receipt-modal';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import BankDetailsModal from 'apps/buyer/components/modal/BankDetailModal';
import AlertWarningModal from 'apps/buyer/components/modal/AlertWarningModal';
import PayXLoginModal from 'apps/buyer/components/modal/PayXLoginModal';
import BuyerProfileModal from 'apps/buyer/components/new-rfq/BuyerProfileModal';

// Import animations and utilities
import MovingCard from 'apps/buyer/app/(todo)/nft-minting/page';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  bindPayxListeners,
  emitOrderCreate,
  PayxEventHandlers,
} from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { usePayxPaymentState } from 'apps/buyer/hooks/usePayxPaymentState';
import { payxLog } from 'apps/buyer/utils/payx-log';
import { buildPayxKey } from 'apps/buyer/utils/payx-payment-status';
import type { PayxTerminalState } from 'apps/buyer/components/modal/PayX-Payment-Modal';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import {
  BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST,
  BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT,
  BUYER_RFQ_SELLER_ONGOING_QUOTEREJECT,
  BUYER_RFQSELLER_ONGOING_QUOTE_ACCEPTED,
} from 'apps/buyer/constants/mix_panel_constant';
import { buildPayxExtraBody, getMatchBreakdownTooltip, getUserData } from 'apps/buyer/utils/functions';
import { usePathname } from 'next/navigation';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import { WTX_LOGO_2 }  from 'apps/buyer/assets';
import VERIFY_BADGE from 'apps/buyer/assets/verify-badge.png';
import { AdditionalNotesSummaryCard, TransportDetailsCard } from '@wtx/shared/ui';
import { AdditionalProductTable } from 'apps/buyer/components/rfq-components/additional-product-table';

/**
 * Maps API response to QuoteCardData format
 */
const mapToQuoteCardData = (rfqData: any, quoteData: any, sourcing?: string): QuoteCardData => {
  const quote = quoteData || {};
  const rfq = rfqData || {};
  const isLivestock = (() => {
    const shipmentType = String(rfq?.shipmentType || quote?.shipmentType || '')
      .trim()
      .toLowerCase()
      .replace(/[_\s-]+/g, '');
    if (shipmentType.includes('livestock')) return true;
    if (rfq?.livestockTransportDetails || quote?.livestockTransportDetails) return true;
    return Boolean(
      rfq?.headcount ||
        rfq?.avgWeightPerAnimal ||
        rfq?.species ||
        rfq?.breed
    );
  })();
  const connectedService =
    (Array.isArray(quote?.connectedPpdServices) && quote.connectedPpdServices[0]) ||
    (Array.isArray(rfq?.connectedPpdServices) && rfq.connectedPpdServices[0]) ||
    null;
  const serviceSnapshot = connectedService?.snapshot || {};

  // Format address from pickUpAddress (check quote first, then rfq level)
  let address = 'N/A';
  const pickupAddr = quote?.pickUpAddress || quote?.pickupAddress || rfq?.pickupAddress;
  if (pickupAddr) {
    const addr = pickupAddr;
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

  // Determine seller name based on sourcing type
  const sellerName = sourcing === 'TransxRFQ'
    ? quote?.transxName || rfq?.transxName || 'N/A'
    : quote?.sellerName || quote?.ppdName || rfq?.sellerName || rfq?.ppdName || 'N/A';

  // Get product name - for TransxRFQ, it might be at rfq level
  const productName = serviceSnapshot?.title
    ? serviceSnapshot.title
    : sourcing === 'TransxRFQ'
      ? quote?.productName || rfq?.productName || 'N/A'
      : quote?.productName || rfq?.productName || 'N/A';

  const resolveImageUrl = (value: any): string => {
    if (!value) return '';
    if (typeof value === 'string') return value.trim();
    if (Array.isArray(value)) {
      return resolveImageUrl(value[0]);
    }
    return (value?.url || value?.image || '').trim();
  };

  const serviceMedia = Array.isArray(serviceSnapshot?.serviceMedia) ? serviceSnapshot.serviceMedia : [];
  const serviceMediaUrl =
    resolveImageUrl(serviceMedia[0]) || resolveImageUrl(serviceMedia?.[0]?.url);
  const productImage =
    serviceMediaUrl ||
    resolveImageUrl(quote?.productImage) ||
    resolveImageUrl(rfq?.productImage) ||
    resolveImageUrl(rfq?.companyLogo) ||
    resolveImageUrl(quote?.productExtraImage?.[0]) ||
    '';

  return {
    id: quote?.id || rfq?.id || '',
    productId: quote?.productId || rfq?.productId || '',
    productName: productName,
    productImage: productImage,
    tooltipText: getMatchBreakdownTooltip(quote),
    sellerName: sellerName,
    sellerImage: quote?.sellerImage?.image || quote?.ppdImage?.image || quote?.transxImage?.image || '',
    isVerified: false, // Not available in current query
    averageRating:
      serviceSnapshot?.ppd_service_rating !== undefined && serviceSnapshot?.ppd_service_rating !== null
        ? Number(serviceSnapshot.ppd_service_rating)
        : quote?.averageRating || 0, // Not available in current query
    productRating: quote?.productRating !== undefined && quote?.productRating !== null
      ? Number(quote.productRating)
      : 0, // Not available in current query
    address: address,
    farmName: quote?.farmName || rfq?.farmName || '',
    isSelectedForPayment: (quote?.isSelectedForPayment || rfq?.isSelectedForPayment || false),
    aiMatch: aiMatch,
    estimatedDays: Array.isArray(quote?.estimateTime)
      ? quote?.estimateTime?.[0] ? Number(quote?.estimateTime?.[0]) :
        quote?.estimatedTime
      : quote?.estimatedTime
        ? Number(quote.estimateTime)
        : quote?.estimatedTime
          ? Number(quote.estimatedTime)
          : 0,
    productQuotePrice:
      quote?.productQuotePrice !== undefined && quote?.productQuotePrice !== null
        ? Number(quote.productQuotePrice)
        : 0,
    // For Transx we treat overallPrice as the transport quote; seller keeps productQuotePrice
    transportQuotePrice: quote?.transportQuote !== undefined && quote?.transportQuote !== null
      ? quote.transportQuote
      : 'N/A',
    overallInvoiceAmount: quote?.overallPrice ? Number(quote.overallPrice) : 0,
    currency: '$',
    hsCode: quote?.HSNCode || rfq?.HSNCode || 'N/A',
    category: quote?.category?.name || rfq?.category?.name || 'N/A',
    subCategory: quote?.subCategory?.name || rfq?.subCategory?.name || 'N/A',
    isHighlighted: quote?.newQuote || quote?.quoteUpdated || false,
    quotationDate: quote?.createdAt || quote?.quoteCreatedAt || rfq?.createdAt || '',
    quantity: rfq?.quantity,
    unit: rfq?.unit,
    ppdName: quote?.ppdName || rfq?.ppdName || 'N/A',
    integrityTracker: rfq?.integrityTracker ?? rfq?.requiredTracker ?? false,
    shipmentType: rfq?.shipmentType,
    isLivestock: isLivestock,
    transportType:
      sourcing === 'TransxRFQ'
        ? quote?.transportType || quote?.transportedBy || rfq?.transportedBy || ''
        : quote?.transportType || quote?.transportedBy || rfq?.transportedBy || '',
    // PPD Services - include full array for component display
    connectedPpdServices: Array.isArray(quote?.connectedPpdServices)
      ? quote.connectedPpdServices
      : undefined,
  };
};


const toMoneyNumber = (value: any): number =>
  Math.round((Number(value) || 0) * 100) / 100;

export default function QuoteDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const sourcing = searchParams?.get('sourcing') || '';
  const type = searchParams?.get('type') || '';
  // State variables from source file
  const [open, setOpen] = useState(false);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [isComponentVisible, setIsComponentVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [PayxOpen, setPAyxOpen] = useState(false);
  const [optionMethod, setOptionMethod] = useState(false);
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  // Bank-add modal opened from the "add bank account" confirmation Proceed.
  const [showBankDetailModal, setShowBankDetailModal] = useState(false);
  // PayX not-linked prompt (Yes/No) -> PayX login modal.
  const [showPayxNotLinkedAlert, setShowPayxNotLinkedAlert] = useState(false);
  const [showBankAccountRequired, setShowBankAccountRequired] = useState(false);
  const [showPayxLoginModal, setShowPayxLoginModal] = useState(false);
  const [payxLoginLoading, setPayxLoginLoading] = useState(false);
  // Countries list for the bank-add modal.
  const [countriesList, setCountriesList] = useState<any[]>([]);
  const [showAcceptConfirmation, setShowAcceptConfirmation] = useState(false);
  const [showChangeRequest, setShowChangeRequest] = useState(false);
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
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  // Pay button loading while the pre-payment readiness check is in flight.
  const [payLoading, setPayLoading] = useState(false);
  const [showPaymentSection, setShowPaymentSection] = useState(false);
  const [showPayButton, setShowPayButton] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string>('');
  const [profileUserType, setProfileUserType] = useState<string>('seller');
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [profileImageOverride, setProfileImageOverride] = useState<string>('');
  const [profileImageError, setProfileImageError] = useState(false);
  const markReadTriggeredRef = useRef<Record<string, boolean>>({});
  // Guards the PayX Manual Bank Transfer auto-refresh: prevents the polling
  // fallback and the `orderPurchased` socket flow from both settling the same
  // payment. Reset each time the PayX modal opens.
  const payxSettledRef = useRef(false);
  // Order status captured when the PayX modal opens, so the poll only reacts to
  // a *change* (i.e. the payment actually settling), not a pre-existing status.
  const payxBaselineStatusRef = useRef<string | undefined>(undefined);

  // A terminal PayX event (EXPIRED / cancelled / DECLINE) for this quote. Before
  // this the page reacted only to `status: 'pending'` and `orderPurchased`, so a
  // rejected or expired payment left the waiting dialog open forever.
  const [payxTerminal, setPayxTerminal] = useState<PayxTerminalState | null>(null);
  // `orderPurchased` fires twice on CRB (pay-in + escrow) and the room broadcast
  // can redeliver it, so dedupe the accept per transaction. Within-session guard
  // only — never a source of truth for what the screen shows.
  const handledTransactionsRef = useRef<Set<string>>(new Set());
  // `orderAccepted` landed — the server-side worker owns this payment's accept.
  // Blocks the client mutation even if the build flag says otherwise, so a flag
  // that has drifted out of sync with the backend cannot produce two accepts
  // (and two purchase orders) for one charge.
  const serverAcceptedRef = useRef(false);
  // One `orderCreate` per dialog open, reset when it closes.
  const payxEmittedRef = useRef(false);
  // Lets the socket handlers and acceptRFQHandler (both declared before the hook
  // below) call refreshPaymentState() without a forward reference.
  const payxRefreshRef = useRef<(() => Promise<void> | void) | null>(null);
  // Same forward-reference trick: `payxHandlers` is memoised above the success
  // renderer, so its dependency array cannot name it directly.
  const showAcceptSuccessRef = useRef<((poId?: string | null) => void) | null>(
    null
  );
  const payxRefresh = useCallback(async () => {
    await payxRefreshRef.current?.();
  }, []);

  const quoteId = params.id;
  const rfqId = searchParams?.get('rfqId') || '';
  const rfqType = type === 'invited' ? 'Invited' : 'Open'; // Based on the page context
  const normalizedType = type?.toLowerCase() === 'invited' ? 'invited' : 'open';
  const ongoingRfqRedirectUrl = `/app/new-rfq/ongoing-rfq/open?id=${rfqId || quoteId}&sourcing=${encodeURIComponent(
    sourcing || 'SellerRFQ'
  )}&type=${normalizedType}`;

  // Mutations
  const [markQuoteUnread] = useMutation(MARK_UNREAD);
  const [markQuoteRead] = useMutation(MARK_READ);
  const [acceptRFQ] = useMutation(ACCEPT_RFQ);
  const [acceptTransxRFQ] = useMutation(ACCEPT_TRANSX_RFQ);
  const [acceptPPDRFQ] = useMutation(ACCEPT_PPD_RFQ);
  const [selectPayment] = useMutation(SELECT_PAYMENT_CLICK);
  const [unselectPayment] = useMutation(UNSELECT_PAYMENT_CLICK);

  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);

  // PayX sign-in + link (used by the "link PayX" prompt on the Pay flow).
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' },
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);

  const [fetchPaymentDetails] = useLazyQuery(FETCH_PAYMENT_DETAILS, {
    fetchPolicy: 'network-only',
  });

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
    skip: sourcing !== 'SellerRFQ',
    fetchPolicy: 'network-only',
  });

  const {
    data: transxData,
    loading: transxLoader,
    refetch: refetchTransxRFQDetails,
  } = useQuery(GET_TRANSX_RFQ_DETAIL, {
    variables: {
      input: {
        quoteId: quoteId || null,
        rfqId: rfqId || null,
      },
    },
    skip: sourcing !== 'TransxRFQ',
    fetchPolicy: 'network-only',
  });

  const {
    data: ppdrData,
    loading: ppdrLoader,
    refetch: refetchPPDRFQDetails,
  } = useQuery(GET_PPDRFQ_DETAILS, {
    variables: {
      input: {
        rfqId: rfqId || null,
        quoteId: quoteId || null,
      },
    },
    skip: sourcing !== 'PpdrRFQ',
    fetchPolicy: 'network-only',
  });


  const rfqData = sourcing === 'SellerRFQ'
    ? data?.getRFQDetails?.data
    : sourcing === 'TransxRFQ'
      ? transxData?.getTransxRFQDetails?.data
      : sourcing === 'PpdrRFQ'
        ? ppdrData?.getPPDRFQDetails?.data
        : data?.getRFQDetails?.data;

  // Extract connectedPpdServices from root level of PPD response
  const connectedPpdServicesFromRoot = sourcing === 'PpdrRFQ'
    ? ppdrData?.getPPDRFQDetails?.connectedPpdServices
    : undefined;

  // Merge connectedPpdServices into quoteData if available
  const quoteData = useMemo(() => {
    if (!rfqData?.quote) return undefined;
    return {
      ...rfqData.quote,
      connectedPpdServices: connectedPpdServicesFromRoot || rfqData.quote?.connectedPpdServices,
    };
  }, [rfqData, connectedPpdServicesFromRoot]);
  const Rfq_Quote_Detail = rfqData;
  const QuoteDetail = quoteData;

  // Pre-payment readiness check. Wire-only for now: we fetch, store and log the
  // per-rail flags/messages but do NOT gate the payment flow yet (gating TBD).
  const runFetchPaymentDetails = useCallback(async () => {
    const senderId = Cookies.get('userId') || '';
    // Receiver (counterparty) is derived dynamically from the RFQ sourcing.
    const receiverId =
      sourcing === 'TransxRFQ'
        ? quoteData?.transxId
        : sourcing === 'PpdrRFQ'
          ? quoteData?.ppdId
          : quoteData?.sellerId;
    const receiverUserType =
      sourcing === 'TransxRFQ'
        ? 'TRANSX'
        : sourcing === 'PpdrRFQ'
          ? 'PPD'
          : 'SELLER';

    try {
      const { data } = await fetchPaymentDetails({
        variables: {
          input: {
            senderId,
            senderUserType: 'BUYER',
            receiverId,
            receiverUserType,
          },
        },
      });
      const details = data?.fetchPaymentDetails || null;
      setPaymentDetails(details);
      console.log('[fetchPaymentDetails] buyer', details);
      return details;
    } catch (err) {
      console.error('[fetchPaymentDetails] buyer error', err);
      return null;
    }
  }, [fetchPaymentDetails, sourcing, quoteData?.transxId, quoteData?.ppdId, quoteData?.sellerId]);

  // Pay click: run the pre-payment readiness check for the chosen rail. The Pay
  // button stays disabled/loading while this runs.
  // - Direct: if the sender has no manual bank account (direct.isSenderManual ===
  //   false) prompt to add one; otherwise gate on direct.message and proceed.
  // - PayX: if the sender's PayX is not linked (payx.isSenderPayxLinked === false)
  //   prompt to link it; otherwise gate on payx.message and proceed.
  const handlePayWithReadinessCheck = async (paymentMode: 'bank' | 'payx') => {
    if (payLoading) {
      return;
    }

    setPayLoading(true);
    try {
      const details = await runFetchPaymentDetails();

      if (paymentMode === 'bank') {
        const direct = details?.direct;
        // No manual bank account for the sender -> prompt to add one.
        if (direct?.isSenderManual === false) {
          setShoBankConfimation(true);
          return;
        }
        if (direct?.message) {
          toast.error(direct.message);
          return;
        }
        setDirectOpen(true);
      } else {
        const payx = details?.payx;
        // Sender's PayX account is not linked -> prompt to link it.
        if (payx?.isSenderPayxLinked === false) {
          setShowPayxNotLinkedAlert(true);
          return;
        }
        // Linked, but no primary bank account on the sender side -> show the
        // how-to-add-a-bank-account steps instead of a toast.
        if (payx?.isSenderPrimaryAccount !== true) {
          setShowBankAccountRequired(true);
          return;
        }
        if (payx?.message) {
          toast.error(payx.message);
          return;
        }
        setPAyxOpen(true);
      }
    } finally {
      setPayLoading(false);
    }
  };

  // Sign in to PayX and link the account (used from the "link PayX" prompt).
  const handleLinkPayxAccount = async (values: any) => {
    const wtxUserId = Cookies.get('userId') || '';
    const wtxJwtToken = Cookies.get('accessToken') || '';
    if (!wtxUserId) {
      toast.error('Unable to link PayX account');
      return;
    }
    setPayxLoginLoading(true);
    try {
      const { data: loginData } = await SignIn({
        variables: {
          input: {
            email: values?.email,
            password: values?.password,
            grantType: 'PASSWORD',
            platformType: 'wtx',
            wtxUserId,
            wtxJwtToken,
          },
        },
      });

      if (loginData?.signIn?.status === 'success') {
        const response = await verifyAndLinkPayxAccount({
          variables: {
            input: {
              email: values?.email,
              token: loginData?.signIn?.token,
              refreshAccessToken: loginData?.signIn?.refreshToken,
              tokenExpiredIn: loginData?.signIn?.tokenExpiredIn,
              refreshTokenExpiresIn: loginData?.signIn?.refreshTokenExpiresIn,
            },
          },
        });

        if (response?.data?.verifyAndLinkPayxAccount?.success) {
          toast.success(response?.data?.verifyAndLinkPayxAccount?.message);
          setShowPayxLoginModal(false);
        } else {
          toast.error(response?.data?.verifyAndLinkPayxAccount?.message);
        }
      } else {
        toast.error(loginData?.signIn?.message);
      }
    } catch (err: any) {
      console.error('[PayX link] buyer error', err);
      toast.error(err?.message || 'Error signing in to PayX');
    } finally {
      setPayxLoginLoading(false);
    }
  };

  // Countries list for the bank-add modal (opened from the "add bank" prompt).
  useEffect(() => {
    fetch('https://countriesnow.space/api/v0.1/countries/states')
      .then((response) => response.json())
      .then((result) => {
        const mappedCountries = result?.data?.map((country: any) => ({
          name: country.name,
          label: country.name,
          code: country.iso2,
        }));
        setCountriesList(mappedCountries || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const userId =
      sourcing === 'TransxRFQ'
        ? quoteData?.transxId
        : sourcing === 'PpdrRFQ'
          ? quoteData?.ppdId
          : quoteData?.sellerId;

    const userType =
      sourcing === 'TransxRFQ'
        ? 'transx'
        : sourcing === 'PpdrRFQ'
          ? 'ppd'
          : 'seller';

    if (!userId) {
      setProfileImageOverride('');
      return;
    }

    let isMounted = true;

    const formatAddress = (addressObj: any) => {
      if (!addressObj) return '';
      const parts = [
        addressObj.addressLine1 || addressObj.addressLine,
        addressObj.addressLine2,
        addressObj.city,
        addressObj.state || addressObj.provinceState,
        addressObj.country,
        addressObj.zipCode || addressObj.zipPostalCode,
      ].filter(Boolean);
      return parts.join(', ');
    };

    const fetchProfileImage = async () => {
      try {
        const response = await getUserData(userId, userType);
        const userData =
          response?.data?.getBuyer?.data ||
          response?.data?.getSeller?.data ||
          response?.data?.getPpd?.data ||
          response?.data?.getTransx?.data ||
          response?.items ||
          response ||
          {};
        const image =
          response?.data?.getBuyer?.data?.image ||
          response?.data?.getSeller?.data?.image ||
          response?.data?.getPpd?.data?.image ||
          response?.data?.getTransx?.data?.image ||
          response?.items?.image ||
          response?.image ||
          '';
        if (isMounted) {
          setProfileImageOverride(image || '');
        }
      } catch (err) {
        if (isMounted) {
          setProfileImageOverride('');
        }
      }
    };

    fetchProfileImage();

    return () => {
      isMounted = false;
    };
  }, [quoteData?.sellerId, quoteData?.ppdId, quoteData?.transxId, sourcing]);

  const totalTrackerCost = QuoteDetail?.trackerData?.trackerCost && QuoteDetail?.trackerData?.trackerRequired
    ? parseFloat(QuoteDetail?.trackerData?.trackerCost) * parseInt(QuoteDetail?.trackerData?.trackerRequired || '1')
    : QuoteDetail?.trackerData?.trackerCost
      ? parseFloat(QuoteDetail?.trackerData?.trackerCost)
      : 0;

  const PayxExtraBody = buildPayxExtraBody(
    PaXUserId(),
    sourcing === 'TransxRFQ'
      ? QuoteDetail?.transxId
      : QuoteDetail?.sellerId
        ? QuoteDetail?.sellerId
        : QuoteDetail?.ppdId,
    sourcing === 'TransxRFQ'
      ? QuoteDetail?.transxName
      : QuoteDetail?.sellerId
        ? QuoteDetail?.sellerName
        : QuoteDetail?.ppdName,
    sourcing === 'TransxRFQ'
      ? 'TRANSX'
      : QuoteDetail?.sellerId
        ? 'SELLER'
        : 'PPD',
    'RFQ',
    "BUYER",
    getUserId(),
    toMoneyNumber(sendamount),
    toMoneyNumber(
      sendamount ||
        (totalTrackerCost > 0
          ? (totalTrackerCost + parseFloat(QuoteDetail?.overallPrice || '0')).toFixed(2)
          : parseFloat(QuoteDetail?.overallPrice || '0').toFixed(2))
    ),
    toMoneyNumber(platformfeeamount),
    // `recipientEmail` is left to its default; `trackerCost` is the next
    // positional argument and is dropped from the payload unless it is > 0.
    undefined,
    totalTrackerCost,
  );
  const handlePayxTerminal = useCallback(
    (info: { kind: PayxTerminalState['kind']; reason?: string }) => {
      setPayxTerminal({ kind: info.kind, reason: info.reason });
      setIsComponentVisible(false);
      payxRefreshRef.current?.();
    },
    []
  );

  const payxHandlers: PayxEventHandlers = useMemo(
    () => ({
      onTerminal: ({ kind, reason }) => handlePayxTerminal({ kind, reason }),
      onSettled: () => {
        payxRefreshRef.current?.();
      },
      onAccepted: (payload: any) => {
        serverAcceptedRef.current = true;
        if (payload?.accepted === false) {
          handlePayxTerminal({
            kind: 'declined',
            reason: payload?.error || 'The order could not be created.',
          });
          return;
        }
        showAcceptSuccessRef.current?.(payload?.poId);
        payxRefreshRef.current?.();
      },
      onError: (payload: any) => {
        const message = payload?.message || payload?.error;
        if (message) toast.error(String(message));
      },
    }),
    [handlePayxTerminal, sourcing]
  );

  const payxOrderIds = useMemo(
    () => ({ rfqId: quoteId, orderId: quoteId }),
    [quoteId]
  );

  const payxMatchKeys = useMemo(
    () => ({ rfqId, orderId: quoteId }),
    [rfqId, quoteId]
  );

  useEffect(() => {
    return bindPayxListeners(
      socket,
      payxMatchKeys,
      setPayxResponse,
      payxHandlers
    );
  }, [socket, payxMatchKeys, payxHandlers]);

  useEffect(() => {
    if (!PayxOpen || !QuoteDetail) {
      payxEmittedRef.current = false;
      return;
    }
    if (payxEmittedRef.current) return;
    payxEmittedRef.current = true;

    // Calculate amount based on tracker cost
    const amount = totalTrackerCost > 0
      ? (totalTrackerCost + parseFloat(QuoteDetail?.overallPrice || '0')).toFixed(2)
      : parseFloat(QuoteDetail?.overallPrice || '0').toFixed(2);

    // Charge the buyer the fee-INCLUSIVE total (base + platform fee) shown on the Pay button —
    // `sendamount` is that value (set by PaymentSection, same value used for extraParams.sendAmount).
    // Fall back to the base `amount` only if sendamount isn't populated yet.
    emitOrderCreate(socket, {
      ...payxOrderIds,
      amount: toMoneyNumber(sendamount || amount),
      // Full timestamp, not a bare date. `YYYY-MM-DD` alone was being sent,
      // which is not the datetime the contract specifies.
      createdAt: moment(Rfq_Quote_Detail?.createdAt)
        .local()
        .format('YYYY-MM-DD[T]HH:mm:ss.SSSSSS')
        .toString(),
      extraParams: PayxExtraBody,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PayxOpen, QuoteDetail, payxOrderIds]);

  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    // if (!QuoteDetail) return;

    toastId = toast.loading('Payment Initiated');

    // if (sourcing !== 'TransxRFQ' || sourcing !== 'PpdrRFQ') 
    if (!(['TransxRFQ', 'PpdrRFQ'].includes(sourcing || ''))) {
      setIsComponentVisible(true);
    }
    setTranferLoader(true);
    const UserId = getUserId();
    // Determine recipient info based on sourcing type
    const receipientId = sourcing === 'TransxRFQ'
      ? QuoteDetail?.transxId
      : QuoteDetail?.sellerId
        ? QuoteDetail?.sellerId
        : QuoteDetail?.ppdId;

    const receipientName = sourcing === 'TransxRFQ'
      ? QuoteDetail?.transxName
      : QuoteDetail?.sellerId
        ? QuoteDetail?.sellerName
        : QuoteDetail?.ppdName;

    const receipientType = sourcing === 'TransxRFQ'
      ? 'TRANSX'
      : QuoteDetail?.sellerId
        ? 'SELLER'
        : 'PPD';

    try {
      const { data } = await createPayment({
        variables: {
          input: {
            paymentBy: 'RFQ',
            accountId: UserId,
            amount: totalTrackerCost > 0
              ? (totalTrackerCost + parseFloat(QuoteDetail?.overallPrice || '0')).toFixed(2)
              : parseFloat(QuoteDetail?.overallPrice || '0').toFixed(2),
            quoteId: quoteId,
            receipientEmail: 'vani@yopmail.com',
            receipientId: receipientId,
            receipientName: receipientName,
            receipientType: receipientType,
            image: receiptUrl,
            referenceId: transactionId,
          },
          ...(sourcing === 'TransxRFQ' && { userType: 'BUYER' }),
        },
      });
      if (data?.createPayment?.success) {
        setDirectOpen(false); // Close the modal on success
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
      setIsComponentVisible(false);
    }
  };

  /**
   * Renders the success state. Called only after refreshPaymentState() has
   * confirmed the order actually exists — never straight from a mutation
   * response. The response tells you what one call did; the refresh tells you
   * what is true, which is the only thing that survives the backend flipping to
   * server-side accept.
   */
  const showAcceptSuccess = useCallback(
    (poId?: string | null) => {
      payxSettledRef.current = true;
      setPayxTerminal(null);
      setPAyxOpen(false);
      setShowPayButton(false);
      setShowPaymentSection(false);

      if (poId) setPoIdData(poId);
      setShowRedirectButton(true);
      setIsComponentVisible(true);
      setCardMove(false);
      setApiSuccess(true);
    },
    []
  );
  // Published for `payxHandlers.onAccepted`, which is memoised further up.
  showAcceptSuccessRef.current = showAcceptSuccess;

  /**
   * A PayX payment completed. The client deliberately does NOT accept here.
   *
   * The backend performs the accept for Seller, PPD and TransX and reports it
   * with `orderAccepted`, which `payxHandlers.onAccepted` renders. Calling the
   * mutation as well would race that worker for a single payment, and a losing
   * race means two purchase orders against one charge.
   *
   * So all this does is stop the Manual Bank Transfer poll from double-settling
   * and re-read the server. Note the listeners are bound for the whole screen,
   * not just the dialog, which is what lets a late `orderAccepted` still land.
   */
  const handlePayxPaymentComplete = (paymentId: string) => {
    payxLog('payment complete — accept is owned by the backend worker', {
      sourcing,
      quoteId,
      rfqId,
      paymentId,
    });
    payxSettledRef.current = true;
    payxRefreshRef.current?.();
  };

  /**
   * Accept RFQ — now reached ONLY from the direct / manual bank-transfer rail
   * (`makeDirectTransferApiCall`). That rail emits no `orderPurchased` and no
   * `orderAccepted`, so nothing on the backend accepts it and this client still
   * must. The PayX rail no longer calls this.
   */
  const acceptRFQHandler = async (paymentId: any) => {
    if (!quoteId) return;
    // The worker already accepted this payment. Sending ours too would be a
    // second accept against a single charge.
    if (serverAcceptedRef.current) {
      payxLog('accept skipped — server worker already accepted', { paymentId });
      return;
    }

    // The ESCROWED half of `orderPurchased` is filtered out at the socket layer,
    // but a room broadcast can still redeliver INITIATED. Dedupe per payment so
    // we never send two accepts for one payment.
    const dedupeKey = String(paymentId ?? '');
    if (dedupeKey && handledTransactionsRef.current.has(dedupeKey)) {
      payxLog('accept skipped — already sent for this payment', { paymentId });
      return;
    }
    if (dedupeKey) handledTransactionsRef.current.add(dedupeKey);
    payxLog('-> acceptRFQ*', { sourcing, quoteId, rfqId, paymentId });

    // The `orderPurchased` socket flow is settling this payment; keep the PayX
    // Manual Bank Transfer poll fallback from also firing for the same order.
    payxSettledRef.current = true;
    setLoading(true);

    try {
      let data: any;

      if (sourcing === 'SellerRFQ') {
        const response = await acceptRFQ({
          variables: {
            input: {
              paymentId,
              quoteId: quoteId,
              rfqType: type === 'invited' ? 'Invited' : 'Open',
              rfqId: rfqId,
            },
          },
        });
        data = response.data;
      } else if (sourcing === 'TransxRFQ') {
        const response = await acceptTransxRFQ({
          variables: {
            input: {
              paymentId,
              quoteId: quoteId,
              rfqId: rfqId,
            },
          },
        });
        data = response.data;
      } else if (sourcing === 'PpdrRFQ') {
        const response = await acceptPPDRFQ({
          variables: {
            quoteId: quoteId,
            paymentId: paymentId,
          },
        });
        data = response.data;
      } else {
        toast.error('Invalid sourcing type');
        setLoading(false);
        return;
      }

      // NOTE: Removed direct Google Translate DOM manipulation here.
      // Deleting window.google.translate and removing the script element
      // causes React reconciliation errors (removeChild) because Google Translate
      // wraps text nodes in <font> tags that React doesn't know about.

      // Determine success status and message based on sourcing type
      const isSuccess = sourcing === 'SellerRFQ'
        ? data?.acceptRFQ?.success
        : sourcing === 'TransxRFQ'
          ? data?.acceptTransxRFQ?.success
          : data?.acceptRFQPPD?.success;

      const message = sourcing === 'SellerRFQ'
        ? data?.acceptRFQ?.message
        : sourcing === 'TransxRFQ'
          ? data?.acceptTransxRFQ?.message
          : data?.acceptRFQPPD?.message;

      // Track event
      trackMixpanelEvent(BUYER_RFQSELLER_ONGOING_QUOTE_ACCEPTED, {
        quoteId: quoteId,
        status: isSuccess,
        type: 'open',
      });

      // `poId` is now normalised backend-side across all three flows; the legacy
      // per-flow fields stay as fallbacks for older responses.
      const poId = sourcing === 'SellerRFQ'
        ? data?.acceptRFQ?.data?.poId || data?.acceptRFQ?.data?.sellerPoId
        : sourcing === 'TransxRFQ'
          ? data?.acceptTransxRFQ?.data?.poId || data?.acceptTransxRFQ?.data?.sellerPoId
          : data?.acceptRFQPPD?.poId || data?.acceptRFQPPD?.id;

      payxLog('acceptRFQ* <-', { isSuccess, message, poId: poId ?? null });

      // Every branch ends in refreshPaymentState(): the server, not this response,
      // decides what the user sees.
      await payxRefresh();

      if (isSuccess) {
        showAcceptSuccess(poId);
        // window.localStorage.setItem('rfqTabIndex', '2');
      } else if (/already\s+accepted/i.test(String(message ?? ''))) {
        // NOT an error. The backend worker (or the buyer's other device) got there
        // first — the order exists. Treating this as a failure is the single most
        // likely way to ship a confusing regression during the flag transition.
        showAcceptSuccess(poId);
      } else {
        // Accept failed: allow the poll fallback — and a redelivered
        // `orderPurchased` — to settle a later confirmation, so release the
        // dedupe key rather than burning this transaction.
        payxSettledRef.current = false;
        if (dedupeKey) handledTransactionsRef.current.delete(dedupeKey);
        toast.error(message || 'Failed to accept RFQ');
        setIsComponentVisible(false);
      }
      setLoading(false);
    } catch (err: any) {
      console.error(err);
      const errMessage = String(err?.message ?? '');
      await payxRefresh();
      if (/already\s+accepted/i.test(errMessage)) {
        showAcceptSuccess();
        setLoading(false);
      } else {
        // Accept errored: allow the poll fallback to settle a later confirmation.
        payxSettledRef.current = false;
        if (dedupeKey) handledTransactionsRef.current.delete(dedupeKey);
        toast.error(err.message || 'An error occurred while accepting RFQ');
        setLoading(false);
        setIsComponentVisible(false);
      }
    }
    toast.dismiss(toastId);
    setTranferLoader(false);
  };

  const redirectToRFQ = () => {
    // window.location.href = `/app/rfq`;
    setShowRedirectButton(false);
  };

  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    setShowMoreMenu(false);
    window.print();
  }
  // Download HTML function
  const downloadHTML = () => {
    try {
      // Get the main container element
      const container = document.querySelector(`.${styles.container}`);
      if (!container) {
        toast.error('Content not found');
        return;
      }

      // Clone the container to avoid modifying the original
      const clonedContainer = container.cloneNode(true) as HTMLElement;

      // Get all stylesheets and inline styles
      const allStyles: string[] = [];

      // Get styles from all stylesheets
      const styleSheets = Array.from(document.styleSheets);
      styleSheets.forEach((sheet) => {
        try {
          const rules = Array.from(sheet.cssRules || sheet.rules || []);
          rules.forEach((rule) => {
            if (rule instanceof CSSStyleRule) {
              allStyles.push(rule.cssText);
            } else if (rule instanceof CSSMediaRule) {
              allStyles.push(rule.cssText);
            } else if (rule instanceof CSSKeyframesRule) {
              allStyles.push(rule.cssText);
            }
          });
        } catch (e) {
          // Cross-origin stylesheets may throw errors, skip them
        }
      });

      // Get inline styles from style tags
      const styleTags = Array.from(document.querySelectorAll('style'));
      styleTags.forEach((styleTag) => {
        if (styleTag.textContent) {
          allStyles.push(styleTag.textContent);
        }
      });

      // Create a complete HTML document
      const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RFQ Quote Details - ${rfqData?.productName || 'Quote'}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
            padding: 20px;
            background-color: #f5f5f5;
            line-height: 1.6;
        }
        ${allStyles.join('\n')}
        @media print {
            body {
                background-color: white;
                padding: 0;
            }
            @page {
                margin: 1cm;
            }
        }
    </style>
</head>
<body>
    ${clonedContainer.innerHTML}
</body>
</html>
      `.trim();

      // Create a blob and download
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const fileName = `RFQ-Quote-${quoteId || 'details'}-${new Date().toISOString().split('T')[0]}.html`;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('HTML file downloaded successfully');
    } catch (error: any) {
      console.error('Error downloading HTML:', error);
      toast.error('Failed to download HTML file');
    }
  };
  // Mark as Read
  const MarkQuoteRead = useCallback(async () => {
    if (!quoteId) return;

    try {
      const { data } = await markQuoteRead({
        variables: {
          input: {
            quoteId: quoteId,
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
  }, [markQuoteRead, quoteId]);

  // Unselect Payment Handler
  const handleUnselectPayment = async () => {
    if (!quoteId) return;

    setLoading(true);
    try {
      const { data } = await unselectPayment({
        variables: {
          input: {
            quoteId: quoteId,
          },
        },
      });

      if (data?.unSelectQuoteForPayment?.success) {
        toast.success('Quote marked as unselected for payment');
        // Refetch the API
        sourcing === 'TransxRFQ'
          ? await refetchTransxRFQDetails()
          : sourcing === 'PpdrRFQ'
            ? await refetchPPDRFQDetails()
            : await refetchRFQDetails();

      } else {
        toast.error(data?.unSelectQuoteForPayment?.message || 'Failed to unselect quote for payment');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to unselect quote for payment');
    } finally {
      setLoading(false);
      setShowMoreMenu(false);
    }
  };

  useEffect(() => {
    if (!quoteId) return;

    if (!QuoteDetail?.newQuote) {
      markReadTriggeredRef.current[quoteId] = false;
      return;
    }

    if (markReadTriggeredRef.current[quoteId]) {
      return;
    }

    markReadTriggeredRef.current[quoteId] = true;
    MarkQuoteRead();
  }, [quoteId, QuoteDetail?.newQuote, MarkQuoteRead]);

  // Get Current Order Status for Status Tracker
  const {
    data: orderStatusData,
    refetch: refetchOrderStatus,
    startPolling: startOrderStatusPolling,
    stopPolling: stopOrderStatusPolling,
  } = useQuery(
    GET_CURRENT_ORDER_STATUS,
    {
      variables: {
        rfqId: rfqId || quoteId || null,
        rfqType: rfqType || null,
      },
      skip: !rfqId && !quoteId,
      fetchPolicy: 'network-only',
    }
  );

  // Get Platform Fee for Total Calculation
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const Feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = Feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );

  // Calculate Total Amount
  const totalAmount = useMemo(() => {
    if (!QuoteDetail || !platformFeeItem) return 0;

    const baseAmount = totalTrackerCost > 0 && Rfq_Quote_Detail?.integrityTracker
      ? totalTrackerCost + parseFloat(QuoteDetail?.overallPrice || '0')
      : parseFloat(QuoteDetail?.overallPrice || '0');

    const actualOrder = Rfq_Quote_Detail?.integrityTracker && totalTrackerCost > 0
      ? baseAmount - totalTrackerCost
      : baseAmount;

    const trackerFee = Rfq_Quote_Detail?.integrityTracker && totalTrackerCost > 0
      ? totalTrackerCost
      : 0;

    const TotalPlatformFee = ((actualOrder * platformFeeItem?.feeValue) / 100);
    const totalToPay = actualOrder + TotalPlatformFee;
    const total = totalToPay + trackerFee;

    return total;
  }, [QuoteDetail, Rfq_Quote_Detail, platformFeeItem, totalTrackerCost]);

  // Get current order status
  const currentOrderStatus = orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;

  /**
   * ── refreshPaymentState() ────────────────────────────────────────────────────
   * Bug 1: the page learned that a payment succeeded ONLY from a live
   * `orderPurchased` socket event. Close the tab before it fires and the event is
   * gone — nothing re-delivers it — so the Pay button was rendered from session
   * state that said "I never saw a completion".
   *
   * The fix is to derive the button from a server fetch on every entry to the
   * screen: two calls, four triggers (first open, tab re-focus, route re-enter,
   * and any terminal socket event for this quote). `refetchDetail` below is call 1;
   * the hook runs `GET /wtx/payment-status` as call 2.
   *
   * `GetPlatFormFee` / `FetchPaymentDetails` are deliberately not re-run — they
   * only matter at Pay time and would be wasted latency here.
   */
  // The key the backend dedupes on. Derived from the very ids we emit, so the
  // two cannot drift: `payment-status` would otherwise look up a key no
  // transaction was ever stored under and report "no payment" forever.
  const payxPaymentKey = useMemo(
    () => buildPayxKey(payxOrderIds.rfqId, payxOrderIds.orderId),
    [payxOrderIds]
  );

  /**
   * The per-flow order id — the server's answer to "does an order exist yet?".
   *
   * These are NOT interchangeable. On each response the *other* PO id refers to
   * the upstream order the RFQ was raised against and is populated at RFQ
   * creation, so using it here would hide the Pay button forever:
   *   - GoX  → `poId` is this RFQ's order; `ppdPoId` is the upstream PPD order.
   *   - PPD  → `ppdPoId` is this RFQ's order; `sellerPoId` is the upstream one.
   *   - Seller → `sellerPoId`.
   *
   * `status === 'Accepted'` and `isPaid` are the other two ORDER_CREATED signals
   * and are handled inside the hook.
   */
  const linkedOrderId =
    PoIDData ||
    (sourcing === 'TransxRFQ'
      ? Rfq_Quote_Detail?.poId
      : sourcing === 'PpdrRFQ'
        ? Rfq_Quote_Detail?.ppdPoId
        : Rfq_Quote_Detail?.sellerPoId) ||
    null;

  // Call 1 of refreshPaymentState(): the detail query for this flow, which is
  // what carries `status` and the PO id above. Just that one query.
  //
  // This used to also refetch `getCurrentOrderStatus`, which was wasted: the
  // state machine stopped reading it once the real per-flow PO id landed, and
  // RFQStatusTracker runs its OWN getCurrentOrderStatus, so refetching the
  // page's copy never refreshed the tracker anyway — it was a duplicate request
  // that updated nothing anyone rendered.
  const refetchPayxDetail = useCallback(
    () =>
      sourcing === 'TransxRFQ'
        ? refetchTransxRFQDetails()
        : sourcing === 'PpdrRFQ'
          ? refetchPPDRFQDetails()
          : refetchRFQDetails(),
    [sourcing, refetchTransxRFQDetails, refetchPPDRFQDetails, refetchRFQDetails]
  );

  const {
    phase: payxPhase,
    refresh: refreshPaymentState,
    refreshOnEntry: refreshPaymentStateOnEntry,
    isRefreshing: payxRefreshing,
    pollExhausted: payxPollExhausted,
  } = usePayxPaymentState({
    paymentKey: payxPaymentKey,
    // RFQ-level `data.status`, not `quote.quoteStatus`: all three accepts write
    // 'Accepted' here, and quoteStatus does not exist on the GoX quote type.
    rfqStatus: Rfq_Quote_Detail?.status,
    linkedOrderId,
    refetchDetail: refetchPayxDetail,
    enabled: Boolean(payxPaymentKey),
  });

  // Publish it for the socket handlers and acceptRFQHandler declared above.
  payxRefreshRef.current = refreshPaymentState;

  /**
   * Safety net for the waiting dialog, independent of the socket.
   *
   * The dialog is normally closed by `orderPurchased`. That event is a room
   * broadcast — it can be missed, dropped, or (as with the `orderPurchased`
   * key mismatch) filtered out — and when it is, the dialog used to sit there
   * until the ~11-minute backstop while `payment-status` already knew the
   * payment had settled. Two sources of truth disagreeing, with the wrong one
   * on screen.
   *
   * So close on the server's answer too. Any accept scheduled by the modal was
   * queued on a timer that outlives the unmount, so this does not cancel it.
   */
  useEffect(() => {
    if (!PayxOpen) return;
    if (payxPhase !== 'ORDER_CREATED') return;
    payxLog('closing waiting dialog — server reports this payment settled', {
      paymentKey: payxPaymentKey,
    });
    payxSettledRef.current = true;
    setPAyxOpen(false);
    setOptionMethod(false);
  }, [PayxOpen, payxPhase, payxPaymentKey]);

  // Trigger 3 — route re-enter. A client-side navigation back onto this screen
  // remounts nothing in Next's app router if only the query string changed, so
  // hook the pathname too rather than relying on mount alone. Throttled: on a
  // genuine mount the hook has already refreshed, and this would otherwise
  // duplicate it on every single page load.
  useEffect(() => {
    if (!payxPaymentKey) return;
    refreshPaymentStateOnEntry();
  }, [pathName, payxPaymentKey, refreshPaymentStateOnEntry]);

  // PayX Manual Bank Transfer auto-refresh.
  // With an instant PayX payment the `orderPurchased` socket event arrives quickly
  // and drives acceptRFQHandler. With a Manual Bank Transfer the payment is confirmed
  // asynchronously (funds settle later), so that socket event can be delayed or never
  // reach this client even though PayX has marked the payment successful and the order
  // has settled server-side. Relying on the socket alone leaves the page stuck on the
  // "Waiting for PayX app..." modal. While the PayX modal is open we poll the order
  // status; when it changes we know the payment settled and refresh the page.
  useEffect(() => {
    if (!PayxOpen) return;
    payxSettledRef.current = false;
    // A new attempt has its own accept. Leaving this set from a previous attempt
    // would block the client accept on a payment no worker ever saw.
    serverAcceptedRef.current = false;
    // A decline from a previous attempt must not greet the next one.
    setPayxTerminal(null);
    payxBaselineStatusRef.current = currentOrderStatus;
    startOrderStatusPolling?.(5000);
    return () => {
      stopOrderStatusPolling?.();
    };
    // Intentionally only depends on PayxOpen: we snapshot the baseline status once,
    // when the modal opens, and stop polling when it closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PayxOpen]);

  useEffect(() => {
    if (!PayxOpen || payxSettledRef.current) return;
    // An order status only exists once the payment has been received server-side, so a
    // status that appears (or changes) while we are waiting means the payment settled.
    if (currentOrderStatus && currentOrderStatus !== payxBaselineStatusRef.current) {
      payxSettledRef.current = true;
      stopOrderStatusPolling?.();
      setPAyxOpen(false);
      setOptionMethod(false);
      setPayxResponse([]);
      setShowPayButton(false);
      setShowPaymentSection(false);
      // Refresh RFQ + order details so the status tracker reflects the new state.
      sourcing === 'TransxRFQ'
        ? refetchTransxRFQDetails()
        : sourcing === 'PpdrRFQ'
          ? refetchPPDRFQDetails()
          : refetchRFQDetails();
      refetchOrderStatus?.();
      toast.success('Payment received. Your order status has been updated.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PayxOpen, currentOrderStatus, sourcing]);
  const isVerifiedProfile = Boolean(
    quoteData?.sellerVerified ||
    quoteData?.ppdVerified ||
    quoteData?.transxVerified ||
    rfqData?.sellerVerified ||
    rfqData?.ppdVerified ||
    rfqData?.transxVerified
  );
  const resolveImageUrl = (value: any): string => {
    if (!value) return '';
    if (typeof value === 'string') return value.trim();
    if (Array.isArray(value)) {
      return resolveImageUrl(value[0]);
    }
    return (value?.url || value?.image || '').trim();
  };

  const profileImage =
    profileImageOverride ||
    resolveImageUrl(quoteData?.sellerImage?.image) ||
    resolveImageUrl(quoteData?.sellerImage) ||
    resolveImageUrl(quoteData?.ppdImage?.image) ||
    resolveImageUrl(quoteData?.ppdImage) ||
    resolveImageUrl(quoteData?.transxImage?.image) ||
    resolveImageUrl(quoteData?.transxImage) ||
    (sourcing === 'PpdrRFQ' ? ppdrData?.getPPDRFQDetails?.data?.companyLogo : '') ||
    (sourcing === 'TransxRFQ' ? transxData?.getTransxRFQDetails?.data?.companyLogo : '') ||
    WTX_LOGO_2.src;
  const resolvedProfileImage = profileImageError
    ? WTX_LOGO_2?.src
    : profileImage;

  useEffect(() => {
    if (profileImage && profileImage !== WTX_LOGO_2.src) {
      setProfileImageError(false);
    }
  }, [profileImage]);

  // Map to QuoteCardData
  const quoteCardData = useMemo(() => {
    if (!rfqData || !quoteData) return null;
    const cardData = mapToQuoteCardData(rfqData, quoteData, sourcing);
    return {
      ...cardData,
      isSelectedForPayment:
        (quoteData?.isSelectedForPayment || rfqData?.isSelectedForPayment || false),
    };
  }, [rfqData, quoteData, sourcing]);


  const isRfqDetailLoading =
    sourcing === 'TransxRFQ'
      ? transxLoader
      : sourcing === 'PpdrRFQ'
        ? ppdrLoader
        : dataLoader;

  if (isRfqDetailLoading) {
    return (
      <div className={styles.container} translate="no">
        <div className={styles.inner}>
          <PageHeaderSkeleton showBack badges={0} />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <SkeletonBone width={90} height={38} radius={8} />
            <SkeletonBone width={120} height={38} radius={8} />
            <SkeletonBone width={110} height={38} radius={8} />
          </div>
          <QuoteCardSkeleton />
          <DetailCardSkeleton rows={6} showAddresses />
        </div>
      </div>
    );
  }

    const handleViewProduct = (quote: QuoteCardData) => {
      if (sourcing === 'TransxRFQ') {
        // window.location.href = `/app/vehicles`;
        return;
      }
      window.open(`/product/${quote.productId}`, '_blank');
    };  


  return (
    <>
      <div className={styles.container} translate="no">
        <motion.div
          className={styles.inner}
          variants={pageEnterVariants}
          initial="hidden"
          animate="visible"
        >
          <div className='d-flex justify-content-between align-items-center'>

            <TopHeader
              title={
                sourcing === 'PpdrRFQ' && quoteData?.connectedPpdServices?.[0]?.snapshot?.title
                  ? quoteData.connectedPpdServices[0].snapshot.title
                  : rfqData?.productName || rfqData?.title
              }
              backoption={true}
            />
            <div>

            </div>

          </div>

          {showAcceptConfirmation && (
            <div className={styles.acceptConfirmationBanner}>
              <p className={styles.confirmationMessage}>
                Are you sure you want to accept this quotation?
              </p>
              <div className={styles.confirmationButtons}>
                <button
                  className={styles.confirmationNoButton}
                  onClick={() => setShowAcceptConfirmation(false)}
                  disabled={loading}
                >
                  Not Now
                </button>
                <button
                  className={styles.confirmationYesButton}
                  onClick={async () => {
                    // Bank account is only required at Pay time (handled by the
                    // Pay button in PaymentSection), so accepting a quote must
                    // not open the bank modal here.
                    trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT, {
                      quoteId: quoteId,
                      rfqType: 'open',
                    });
                    setShowAcceptConfirmation(false);
                    setLoading(true);

                    try {
                      // Call select payment mutation
                      const { data: selectData } = await selectPayment({
                        variables: {
                          input: {
                            quoteId: quoteId,

                          },
                        },
                      });

                      if (selectData?.selectQuoteForPayment?.success) {
                        toast.success(selectData?.selectQuoteForPayment?.message);
                        // Refetch the API
                        sourcing === 'TransxRFQ'
                          ? await refetchTransxRFQDetails()
                          : sourcing === 'PpdrRFQ'
                            ? await refetchPPDRFQDetails()
                            : await refetchRFQDetails();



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
              <button className={styles.statusButton}>{type === 'invited' ? 'Invited RFQ' : 'Open RFQ'}</button>
              <button className={styles.statusButton}>For {sourcing === 'TransxRFQ' ? 'GOX' : sourcing === 'PpdrRFQ' ? 'PPD' : 'SELLER'}</button>



            </div>





            <div className={styles.actionButtons}>
              {quoteData?.furtherNegotiationPossible &&
                !(quoteData?.isSelectedForPayment || rfqData?.isSelectedForPayment) && (
                  <button
                    className={styles.statusButton}
                    onClick={() => {
                      setShowChangeRequest(true);
                      trackMixpanelEvent(
                        BUYER_RFQ_SELLER_ONGOING_CHANGE_REQUEST,
                        {
                          quoteId: quoteId,
                          rfqType: 'open',
                        }
                      );
                    }}
                    disabled={transferLoader}
                  >
                    Change Request
                  </button>
                )}
              <button
                className={styles.statusButton}
                aria-label="Print"
                onClick={handlePrint}
              >
                <img src={printIcon.src} alt="Print" width={21} height={21} />
              </button>

              {
                !(rfqData?.isSelectedForPayment || quoteData?.isSelectedForPayment) && (
                  <button
                    className={`${styles.actionButton} ${styles.acceptButton}`}
                    onClick={() => {
                      setShowAcceptConfirmation(true);
                      trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEACCEPT, {
                        quoteId: quoteId,
                        rfqType: 'open',
                      });
                    }}
                    disabled={transferLoader}
                  >
                    Accept
                  </button>
                )
              }

              {
                !(quoteData?.isSelectedForPayment || rfqData?.isSelectedForPayment) && (
                  <button
                    className={`${styles.actionButton} ${styles.rejectButton}`}
                    onClick={() => {
                      setOpen(true);
                      trackMixpanelEvent(BUYER_RFQ_SELLER_ONGOING_QUOTEREJECT, {
                        quoteId: quoteId,
                        rfqType: 'open',
                      });
                    }}
                    disabled={transferLoader}
                  >
                    Reject
                  </button>
                )
              }
            </div >
            {(quoteData?.isSelectedForPayment || rfqData?.isSelectedForPayment) && (
              <div className={styles.moreMenuWrapper}>
                <button
                  onClick={() => setShowMoreMenu((prev) => !prev)}
                  className={styles.moreButton}
                  aria-label="More options"
                  aria-expanded={showMoreMenu}
                  disabled={loading}
                >
                  <MoreVertical size={20} />
                </button>
                {showMoreMenu && (
                  <div className={styles.moreMenu} role="menu">
                    <button
                      className={styles.moreMenuItem}
                      onClick={handleUnselectPayment}
                      type="button"
                      role="menuitem"
                      disabled={loading}
                    >
                      Mark as unselect
                    </button>
                  </div>
                )}
              </div>
            )}
          </div >

          {/* Status Tracker with Pay Button - Always show when selected for payment */}
          {
            (rfqData?.isSelectedForPayment || quoteData?.isSelectedForPayment) && (
              <div className={styles.workflowSection}>
                <div className='d-flex justify-content-between align-items-center'>
                  <h4 className={styles.sectionTitle}>RFQ ID: {rfqId}</h4>

                  <div className={styles.currentOwner}>
                    <span>Current Owner - {sourcing === 'TransxRFQ' ? 'Gox' : sourcing === 'PpdrRFQ' ? 'PPD' : 'Seller'}</span>
                  </div>
                </div>

                {/* RFQ Status Tracker */}

                <RFQStatusTracker
                  currentStatus={currentOrderStatus}
                  rfqId={rfqId || quoteId}
                  rfqType={rfqType}
                  isSelectedForPayment={
                    quoteData?.isSelectedForPayment
                    || rfqData?.isSelectedForPayment}
                  totalAmount={totalAmount}
                  currency="$"
                  // Derived from the server, not from `showPayButton` alone.
                  // PROCESSING must never offer Pay: the money is already taken
                  // and the backend worker is still running, so a Pay button here
                  // is exactly the double payment being fixed. The pre-resolution
                  // window is UNKNOWN and also withholds Pay; a *failed* lookup
                  // deliberately falls through to CAN_PAY so an unreachable PayX
                  // cannot brick the button — duplicate prevention is server-side.
                  showPayButton={
                    showPayButton && !showPaymentSection && payxPhase === 'CAN_PAY'
                  }
                  onPayButtonClick={() => {
                    // Validation intentionally removed for now: clicking simply
                    // initiates the next step (reveals the payment/rail section).
                    setShowPayButton(false);
                    setShowPaymentSection(true);
                  }}
                  poId={linkedOrderId || undefined}
                  sourcing={sourcing}
                  ppdrData={ppdrData}
                  onStatusUpdate={() => {
                    sourcing === 'TransxRFQ'
                      ? refetchTransxRFQDetails()
                      : sourcing === 'PpdrRFQ'
                        ? refetchPPDRFQDetails()
                        : refetchRFQDetails();
                  }}
                />

              </div>
            )
          }


          {/* There is a real window where the payment is taken but the order is
              not yet created (the backend worker is still running). Say so instead
              of rendering the payment rails again — an unexplained gap where the
              Pay button used to be reads as a broken page. */}
          {
            (quoteData?.isSelectedForPayment || rfqData?.isSelectedForPayment) &&
            payxPhase === 'PROCESSING' && !PayxOpen && (
              <div className={styles.paymentProcessing} role="status" aria-live="polite">
                <div className={styles.paymentProcessingIcon} aria-hidden="true">
                  <span className={styles.paymentProcessingSpinner} />
                </div>

                <div className={styles.paymentProcessingBody}>
                  {/* `isPending` means a request is LIVE in PayX — it does not mean
                      the money has moved. So this must not claim the payment was
                      received; it names the state and the one action that resolves
                      it (approve it in PayX). */}
                  <h4 className={styles.paymentProcessingTitle}>
                    Payment request in progress
                  </h4>
                  <p className={styles.paymentProcessingText}>
                    A request for this order is already open in your PayX app.
                    Complete it there and this page will update on its own. You
                    can&apos;t start a second payment while it&apos;s open.
                  </p>
                  {/* Only after the 30s poll gives up. Deliberately does not say
                      "failed": the payment may well have succeeded with the
                      confirmation event lost, so the copy must not imply either. */}
                  {payxPollExhausted && (
                    <p className={styles.paymentProcessingHint}>
                      Still waiting on PayX. If you&apos;ve already approved it, use
                      Check again. Requests expire after about 10 minutes, and then
                      you can retry.
                    </p>
                  )}
                </div>

                <div className={styles.paymentProcessingActions}>
                  <button
                    type="button"
                    className={styles.paymentProcessingButton}
                    onClick={() => refreshPaymentState()}
                    disabled={payxRefreshing}
                  >
                    <RefreshCw
                      size={15}
                      className={`${styles.paymentProcessingButtonIcon} ${
                        payxRefreshing ? styles.paymentProcessingButtonIconSpinning : ''
                      }`}
                    />
                    {payxRefreshing ? 'Checking…' : 'Check again'}
                  </button>
                </div>
              </div>
            )
          }

          {/* Payment Completion Section */}
          {
            (quoteData?.isSelectedForPayment || rfqData?.isSelectedForPayment) &&
            showPaymentSection && payxPhase === 'CAN_PAY' && (
              <PaymentSection
                onPaymentModeChange={(mode) => setSelectedPaymentMode(mode)}
                selectedPaymentMode={selectedPaymentMode}
                setDirectOpen={setDirectOpen}
                payLoading={payLoading}
                onPayClick={handlePayWithReadinessCheck}
                // API integration props
                orderId={quoteId}
                rfqId={rfqId || quoteId}
                rfqType={rfqType || 'Open'}
                orderAmount={
                  totalTrackerCost > 0 && Rfq_Quote_Detail?.integrityTracker
                    ? totalTrackerCost + parseFloat(QuoteDetail?.overallPrice || '0')
                    : parseFloat(QuoteDetail?.overallPrice || '0')
                }
                trackerCost={totalTrackerCost > 0 ? totalTrackerCost : undefined}
                trackerNumber={QuoteDetail?.trackerData?.trackerRequired}
                integrityTracker={Rfq_Quote_Detail?.integrityTracker}
                country={Rfq_Quote_Detail?.country}
                setsendamount={setsendamount}
                setplatformamount={setplatformamount}
                hasBankAccount={Rfq_Quote_Detail?.sellerBankAccountAdded || Rfq_Quote_Detail?.ppdBankAccountAdded || Rfq_Quote_Detail?.transxBankAccountAdded}
                hasPayXAccount={Rfq_Quote_Detail?.sellerPlaidAccountAdded || Rfq_Quote_Detail?.ppdPlaidAccountAdded || Rfq_Quote_Detail?.transxPlaidAccountAdded}
                poId={linkedOrderId || undefined}
                hideStatusTracker={true}
                onStatusUpdate={() => {
                  // Refetch RFQ details after status update
                  refetchRFQDetails();
                }}
              />
            )
          }

          {/* Change Request Section */}
          {
            showChangeRequest && quoteData?.furtherNegotiationPossible && !(sourcing === 'PpdrRFQ' ? quoteData?.isSelectedForPayment : rfqData?.isSelectedForPayment) && (
              <ChangeRequestSection
                quoteId={quoteId || ''}
                quoteData={QuoteDetail}
                onCancel={() => {
                  setShowChangeRequest(false);
                }}
                onSuccess={() => {
                  setShowChangeRequest(false);
                  sourcing === 'TransxRFQ'
                    ? refetchTransxRFQDetails()
                    : sourcing === 'PpdrRFQ'
                      ? refetchPPDRFQDetails()
                      : refetchRFQDetails();
                }}
              />
            )
          }

          {/* Profile Section */}
          {
            quoteData && (
              <div className={styles.profileSection}>
                {/* Verified Profile Badge */}
                {
                  isVerifiedProfile && (
                    <div className={styles.verifiedBadgeContainer}>
                      <img
                        src={VERIFY_BADGE.src}
                        alt="Verified Profile"
                        className={styles.verifiedBadge}
                      />
                    </div>
                  )
                }

                {/* Profile Card */}
                <div className={styles.profileCard}>
                  {/* Logo Section */}
                  <Image
                    src={resolvedProfileImage}
                    className={styles.logoSection}
                    alt="Profile Logo"
                    width={58}
                    height={58}
                    unoptimized
                    onError={() => setProfileImageError(true)}
                  />

                  {/* Company Info Section */}
                  <div className={styles.companyInfoSection}>
                    <div className={styles.companyHeader}>
                      <h3 className={styles.companyName}>
                        {sourcing === 'TransxRFQ'
                          ? quoteCardData?.farmName || quoteData?.transxName || rfqData?.transxName || 'Company Name'
                          : quoteCardData?.farmName || quoteData?.sellerName || quoteData?.ppdName || rfqData?.sellerName || 'Company Name'}
                      </h3>
                      {(quoteData?.averageRating > 0) && (
                        <div className={styles.ratingStars}>
                          {(() => {
                            const rating = quoteData?.averageRating || 0;
                            return Array.from({ length: 5 }).map((_, i) => {
                              const fillPercent = Math.min(Math.max((rating - i) * 100, 0), 100);

                              return (
                                <svg
                                  key={`star-${i}`}
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  className={styles.starIcon}
                                >
                                  <defs>
                                    <linearGradient id={`star-fill-${i}`}>
                                      <stop offset={`${fillPercent}%`} stopColor="#FFB800" />
                                      <stop offset={`${fillPercent}%`} stopColor="transparent" />
                                    </linearGradient>
                                  </defs>
                                  <path
                                    d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                                    fill={`url(#star-fill-${i})`}
                                    stroke="#E5E7EB"
                                    strokeWidth={1}
                                  />
                                </svg>
                              );
                            });
                          })()}
                        </div>
                      )}
                    </div>
                    <p className={styles.companyAddress}>
                      {
                        ((quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress)
                          ? [
                            (quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress)?.addressLine1,
                            (quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress)?.addressLine2,
                            (quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress)?.city,
                            (quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress)?.state,
                            (quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress)?.country,
                            (quoteData?.pickUpAddress || quoteData?.pickupAddress || rfqData?.pickupAddress)?.zipCode,
                          ]
                            .filter(Boolean)
                            .join(' ')
                          : quoteCardData?.address || 'Address not available')
                      }
                    </p >
                  </div >

                  {/* View Profile Button */}
                  < div className={styles.viewProfileButtonSection} >
                    <button
                      className={styles.viewProfileButton}
                      onClick={() => {
                        // Determine userId and userType based on sourcing
                        let userId = '';
                        let userType = 'seller';

                        if (sourcing === 'TransxRFQ' && quoteData?.transxId) {
                          userId = quoteData.transxId;
                          userType = 'transx';
                        } else if (sourcing === 'PpdrRFQ' && quoteData?.ppdId) {
                          userId = quoteData.ppdId;
                          userType = 'ppd';
                        } else if (quoteData?.sellerId) {
                          userId = quoteData.sellerId;
                          userType = 'seller';
                        }

                        if (userId) {
                          setProfileUserId(userId);
                          setProfileUserType(userType);
                          setShowProfileModal(true);
                        }
                      }}
                      disabled={!quoteData?.sellerId && !quoteData?.transxId && !quoteData?.ppdId}
                    >
                      View Profile
                    </button>
                  </div >
                </div >
              </div >
            )
          }

          {/* Quote Card */}
          {
            quoteCardData && (
              <div className={styles.quoteCardWrapper}>
                <QuoteCard
                  quote={quoteCardData}
                  type={type}
                  quoteId={quoteId}
                  businessInfo={
                    sourcing === 'PpdrRFQ'
                      ? rfqData?.ppdBusinessInfo
                      : sourcing === 'SellerRFQ'
                        ? rfqData?.sellerBusinessInfo
                        : sourcing === 'TransxRFQ'
                          ? rfqData?.transxBusinessInfo
                          : undefined
                  }
                  sourcing={sourcing}
                  // Hide AI Match for livestock seller RFQs (invited RFQs with livestock)
                  showAiMatch={!(sourcing === 'SellerRFQ' && quoteCardData?.isLivestock)}
                  handlequoteclick={(quote: any) => {
                    router.push(
                      `/app/new-rfq/ongoing-rfq/open/${quote.id}?rfqId=${rfqId || quoteId}&sourcing=${encodeURIComponent(
                        sourcing || 'SellerRFQ'
                      )}&type=${normalizedType}`
                    );
                  }}
                  onPayClick={() => {
                    router.push(
                      `/app/new-rfq/ongoing-rfq/open/${quoteCardData.id}?rfqId=${rfqId || quoteId}&sourcing=${encodeURIComponent(
                        sourcing || 'SellerRFQ'
                      )}&type=${normalizedType}`
                    );
                  }}
                  showViewServiceButton={sourcing === 'PpdrRFQ'}
                  showpay={false}
                  onViewProduct={handleViewProduct}
                />
              </div>
            )
          }

          {/* Required Materials Table - Only for PpdrRFQ */}
          {
            sourcing === 'PpdrRFQ' && ppdrData?.getPPDRFQDetails?.data?.quote?.additionalRequiredProduct &&
            ppdrData.getPPDRFQDetails.data.quote.additionalRequiredProduct.length > 0 && (
              <AdditionalProductTable additionalRequiredProduct={ppdrData.getPPDRFQDetails.data.quote.additionalRequiredProduct} />

            )
          }


          <RFQDetailsSection rfqData={rfqData} quoteData={quoteData} sourcing={sourcing} isInvited={type === 'invited'} />
        </motion.div>
      </div >

      {/* Modals */}
      {
        open && (
          <CancelOpenRfq
            quoteId={quoteId}
            refetch={() => {
              router.back();
            }}
            type="reject"
            quoteType="Open"
            rfqId={rfqId || quoteId}
            rfqType="Invited"
            redirectUrl={ongoingRfqRedirectUrl}
            onClose={() => setOpen(false)}
          />
        )
      }



      {
        PayxOpen && (
          <PayXPaymentModal
            payxResponse={payxResponse}
            onClose={() => {
              setPAyxOpen(false);
              setOptionMethod(false);
              setPayxTerminal(null);
              // Closing re-derives state from the server, which is what decides
              // whether Pay comes back.
              refreshPaymentState();
            }}
            acceptOrder={(paymentId: string) =>
              handlePayxPaymentComplete(paymentId)
            }
            setIsComponentVisible={setIsComponentVisible}
            animation={true}
            terminal={payxTerminal}
            // ~11-minute backstop. A timeout is not a failure — the payment may
            // have succeeded with the event lost, so let the refresh decide.
            onTimeout={() => {
              setPAyxOpen(false);
              refreshPaymentState();
            }}
            onRefreshStatus={() => refreshPaymentState()}
            isRefreshing={payxRefreshing}
          />
        )
      }

      {
        showBankConfirmation && (
          <BankConfirmationModal
            content={
              paymentDetails?.direct?.message ||
              'Please add your bank account before sending a quote.'
            }
            onClose={() => setShoBankConfimation(false)}
            onProceed={() => {
              setShoBankConfimation(false);
              setShowBankDetailModal(true);
            }}
          />
        )
      }
      {
        showBankDetailModal && (
          <BankDetailsModal
            onClose={() => setShowBankDetailModal(false)}
            countriesList={countriesList}
            isAccountAdded={Rfq_Quote_Detail?.isBankAdded ?? false}
            refetchUserDetails={() => {
              setShowBankDetailModal(false);
              refetchRFQDetails();
            }}
          />
        )
      }
      {
        showPayxNotLinkedAlert && (
          <AlertWarningModal
            textLine1={
              paymentDetails?.payx?.message ||
              "Your PayX account isn't linked yet."
            }
            textLine2="Would you like to link it now?"
            handleAlert={() => {
              setShowPayxNotLinkedAlert(false);
              setShowPayxLoginModal(true);
            }}
            handleClose={() => setShowPayxNotLinkedAlert(false)}
          />
        )
      }
      {/* PayX linked but no primary bank account set on the sender side */}
      <PayxBankAccountRequiredModal
        open={showBankAccountRequired}
        panelName="Buyer"
        onClose={() => setShowBankAccountRequired(false)}
      />
      {
        showPayxLoginModal && (
          <PayXLoginModal
            handleClose={() => setShowPayxLoginModal(false)}
            handleSuccess={handleLinkPayxAccount}
            payxloading={payxLoginLoading}
          />
        )
      }
      {
        DirectOpen && (
          <DirectBankModal
            onClose={() => {
              setDirectOpen(false);
              setOptionMethod(false);

            }}
            country={Rfq_Quote_Detail?.country}
            onSubmit={(values: any) => {
              makeDirectTransferApiCall(values);
            }}
            startWithReceipt
          />
        )
      }

      {/* Buyer Profile Modal */}
      {
        showProfileModal && profileUserId && (
          <BuyerProfileModal
            isOpen={showProfileModal}
            onClose={() => {
              setShowProfileModal(false);
              setProfileUserId('');
              setProfileUserType('seller');
            }}
            userId={profileUserId}
            userType={profileUserType}
          />
        )
      }

      {/* Animation Component */}
      {
        isComponentVisible && (
          <MovingCard
            PoIDData={PoIDData}
            showNFTCard={showNFTCard}
            OngoingInviteDetail={Rfq_Quote_Detail}
            isCardMove={isCardMove}
            countdown={countdown}
            showRedirectButton={showRedirectButton}
            redirectToRFQ={redirectToRFQ}
            setCountdown={setCountdown}
            type="new-rfq"
            sourcing={sourcing}

            apiSuccess={apiSuccess}
            setShowNFTCard={setShowNFTCard}
          />
        )
      }
    </>
  );
}
