'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import moment from 'moment';
import { Star } from 'apps/buyer/components/star/star';
import { ConfirmItemsModal } from 'apps/buyer/components/modal/confirm-items-modal';
import styles from './seller-order-summary.module.css';
import QRCodeModal from '../modal/qr-code-modal';
import NftReceivedCard from 'apps/buyer/app/(todo)/nft-received/page';
import SellerRatingSection, {
  SellerRatingSectionRef,
} from 'apps/buyer/app/(static)/purchase-order/components/SellerRatingSection';
import { MoreVertical } from 'lucide-react';
import { ThirdPartySection } from './third-party-section';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';

interface SellerOrderSummaryProps {
  orderData: any;
  connectedOrdersData?: any;
  vendor?: any;
  isInTransit?: boolean;
  isProcessing?: boolean;
  quoteData?: {
    id?: string;
    productQuotePrice?: number;
    overallPrice?: number;
    estimateTime?: number;
  };
  rfqData?: {
    id?: string;
    createdAt?: string;
  };
  poId?: string;
  packageDetails?: any[];
  onStartProcessing?: () => void;
  refetchOrderDetails?: any;
  refetchConnectedOrders?: any;
  onChangeRFQ?: (orderData: any) => void; // Callback for Change button
  onDisconnect?: (rfqId: string) => Promise<void>; // Called on confirm disconnect (before change mode)
  // Props for ThirdPartySection when in change mode
  showChangeSection?: boolean;
  rfqs?: any[];
  searchTerm?: string;
  setSearchTerm?: (term: string) => void;
  selectedRFQ?: string | null;
  handleToggleSelect?: (rfqId: string) => void;
  handleAssign?: () => void;
  isassigning?: boolean;
  getVendorName?: (rfq: any) => string;
  getBoxCount?: (rfq: any) => number;
  rfqloading?: boolean;
  readyItems?: number;
  mainOrderData?: any;
  isBspgFlow?: boolean;
  displayReviewStep?: 'delivery' | 'ppd' | 'seller';
  summaryOnly?: boolean;
  showReviewSection?: boolean;
}

const getReviewRecordId = (item: any, fallbackId = '') =>
  [
    item?.id,
    item?.poId,
    item?.orderId,
    item?.transxId,
    item?.sellerId,
    item?.mainOrderId,
  ]
    .map((value) => String(value || '').trim())
    .find(Boolean) || fallbackId;

const buildPendingTransxReviewQueue = (items: any[] = []) => {
  const seenIds = new Set<string>();

  return items.filter((item: any, index: number) => {
    if (item?.isReviewAdded !== false) {
      return false;
    }

    const recordId = getReviewRecordId(item, `pending-transx-${index}`);
    if (seenIds.has(recordId)) {
      return false;
    }

    seenIds.add(recordId);
    return true;
  });
};

export default function SellerOrderSummary({
  orderData,
  connectedOrdersData,
  vendor,
  isInTransit = false,
  isProcessing = false,
  quoteData,
  rfqData,
  poId,
  packageDetails,
  onStartProcessing,
  refetchOrderDetails,
  refetchConnectedOrders,
  onChangeRFQ,
  onDisconnect,
  showChangeSection = false,
  rfqs,
  searchTerm,
  setSearchTerm,
  selectedRFQ,
  handleToggleSelect,
  handleAssign,
  isassigning,
  getVendorName,
  getBoxCount,
  rfqloading,
  readyItems,
  mainOrderData,
  isBspgFlow = false,
  displayReviewStep,
  summaryOnly = false,
  showReviewSection = true,
}: SellerOrderSummaryProps) {
  if (!orderData) return null;

  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(true);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [disconnectLoading, setDisconnectLoading] = useState(false);
  const [pendingOrderDataForChange, setPendingOrderDataForChange] = useState<any>(null);
  const deliveryRatingSectionRef = useRef<SellerRatingSectionRef>(null);
  const ppdRatingSectionRef = useRef<SellerRatingSectionRef>(null);
  const sellerRatingSectionRef = useRef<SellerRatingSectionRef>(null);
  const [reviewStep, setReviewStep] = useState<'delivery' | 'ppd' | 'seller'>('delivery');
  const [hasPendingFollowupReview, setHasPendingFollowupReview] = useState(false);
  const [submittedReviewSteps, setSubmittedReviewSteps] = useState<{
    delivery: boolean;
    seller: boolean;
  }>({
    delivery: false,
    seller: false,
  });
  const [sellerReviewSubmitted, setSellerReviewSubmitted] = useState(false);
  const [completedDeliveryReviewIds, setCompletedDeliveryReviewIds] = useState<
    string[]
  >([]);
  console.log(orderData);

  // Determine order status for button logic
  const orderStatus = orderData.orderStatus || '';
  const isOnHold =
    orderStatus === 'ON_HOLD' ||
    orderStatus === 'ONHOLD' ||
    orderStatus === 'OPEN';
  const isInTransitStatus =
    orderStatus === 'IN_TRANSIT' || orderStatus === 'INTRANSIT' || isInTransit;
  const isDelivered = orderData?.orderStatus === 'DELIVERED';
  const reviewProgressStorageKey = summaryOnly
    ? ''
    : `buyer:seller-review:pending:${orderData?.id || poId || ''}:${isBspgFlow ? 'bspg' : 'default'}`;
  const shouldContinueSecondReview =
    !summaryOnly && hasPendingFollowupReview && !sellerReviewSubmitted;
  const reviewOrderFlow = isBspgFlow ? 'BSPG' : 'BSG';
  const persistReviewProgress = (
    nextStep: 'delivery' | 'ppd' | 'seller',
    nextSubmitted: { delivery: boolean; seller: boolean }
  ) => {
    try {
      window.localStorage.setItem(
        reviewProgressStorageKey,
        JSON.stringify({
          hasPendingFollowupReview: true,
          reviewStep: nextStep,
          submittedReviewSteps: nextSubmitted,
        })
      );
    } catch {
      // No-op: storage access can fail in restricted environments.
    }
  };

  useEffect(() => {
    setCompletedDeliveryReviewIds([]);
  }, [reviewProgressStorageKey]);

  // Get vendor information - handle both seller and transx structures
  const seller = orderData.seller || orderData.transx || vendor;
  const businessName = seller?.businessName || orderData.title || 'N/A';
  const vendorImage = seller?.image || '';
  const rating = 5; // Default to 5 stars as shown in image

  // Format address
  const formatAddress = (address: any): string => {
    if (!address) return 'N/A';
    if (Array.isArray(address)) {
      return formatAddress(address[0]);
    }
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode || address.postalCode,
    ].filter(Boolean);
    return parts.join(' ') || 'N/A';
  };

  // Handle deliveryAddress array (from transxOrderDetails)
  const getDeliveryAddress = () => {
    if (
      orderData.deliveryAddress &&
      Array.isArray(orderData.deliveryAddress) &&
      orderData.deliveryAddress.length > 0
    ) {
      return orderData.deliveryAddress[0];
    }
    return orderData.deliveryAddress || orderData.pickupAddress;
  };

  const vendorAddress = formatAddress(
    seller?.address || getDeliveryAddress() || orderData.pickupAddress
  );
  const ppdEntity = mainOrderData?.ppd || mainOrderData?.ppdr || {};
  const sellerEntity = mainOrderData?.seller || {};
  const matchesOrderRecord = (item: any) => {
    const candidateIds = [
      item?.id,
      item?.poId,
      item?.orderId,
      item?.transxId,
      item?.sellerId,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);
    const currentIds = [
      orderData?.id,
      orderData?.poId,
      orderData?.orderId,
      orderData?.transxId,
      mainOrderData?.id,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

    return candidateIds.some((candidateId) => currentIds.includes(candidateId));
  };
  const connectedOrder = connectedOrdersData?.order || null;
  const connectedSellerOrder =
    connectedOrdersData?.sellerOrders?.find((item: any) => matchesOrderRecord(item)) ||
    connectedOrdersData?.sellerOrders?.[0] ||
    null;
  const connectedTransxOrder =
    connectedOrdersData?.transxOrders?.find((item: any) => matchesOrderRecord(item)) ||
    connectedOrdersData?.transxOrders?.[0] ||
    null;
  const pendingDeliveryReviewQueue = useMemo(() => {
    const connectedTransxOrders = Array.isArray(connectedOrdersData?.transxOrders)
      ? connectedOrdersData.transxOrders
      : [];
    const pendingReviewQueue = buildPendingTransxReviewQueue(connectedTransxOrders);

    if (!completedDeliveryReviewIds.length) {
      return pendingReviewQueue;
    }

    const completedIds = new Set(completedDeliveryReviewIds);
    return pendingReviewQueue.filter((item: any, index: number) => {
      const recordId = getReviewRecordId(item, `pending-transx-${index}`);
      return !completedIds.has(recordId);
    });
  }, [completedDeliveryReviewIds, connectedOrdersData?.transxOrders]);
  const currentDeliveryReviewOrder =
    showReviewSection && pendingDeliveryReviewQueue.length > 0
      ? pendingDeliveryReviewQueue[0]
      : connectedTransxOrder || orderData;
  const resolveReviewMeta = (
    record: any,
    role: 'seller' | 'ppd' | 'transx',
    fallbackName: string
  ) => {
    const entity =
      role === 'ppd'
        ? record?.ppd || record?.ppdr
        : role === 'seller'
          ? record?.seller
          : record?.transx;
    const source = record || {};
    const parsedRating = Number(
      source?.averageRating ?? entity?.averageRating ?? NaN
    );
    return {
      businessName:
        entity?.businessName ||
        source?.businessName ||
        source?.title ||
        fallbackName,
      address: formatAddress(
        entity?.address ||
        source?.deliveryAddress ||
        source?.pickupAddress ||
        source?.address ||
        null
      ),
      averageRating: Number.isFinite(parsedRating)
        ? Math.max(0, Math.min(5, parsedRating))
        : null,
    };
  };
  const deliveryReviewMeta = resolveReviewMeta(
    currentDeliveryReviewOrder || orderData,
    'transx',
    orderData?.title || 'Transport Company'
  );
  const sellerReviewMeta = resolveReviewMeta(
    connectedSellerOrder || mainOrderData || orderData,
    'seller',
    orderData?.title || 'Seller'
  );
  const ppdReviewMeta = resolveReviewMeta(
    connectedOrder || mainOrderData || orderData,
    'ppd',
    'PPD'
  );
  const orderReviewAlreadySubmitted = Boolean(
    mainOrderData?.isReviewAdded ||
    connectedOrder?.isReviewAdded ||
    orderData?.isReviewAdded
  );
  const legacyDeliveryReviewAlreadySubmitted = Boolean(
    orderReviewAlreadySubmitted ||
    orderData?.isTransxReviewAdded ||
    connectedTransxOrder?.isTransxReviewAdded ||
    connectedTransxOrder?.isReviewAdded
  );
  const deliveryReviewAlreadySubmitted = Array.isArray(connectedOrdersData?.transxOrders)
    ? pendingDeliveryReviewQueue.length === 0
    : legacyDeliveryReviewAlreadySubmitted;
  const sellerReviewAlreadySubmitted = Boolean(
    orderReviewAlreadySubmitted ||
    connectedSellerOrder?.isReviewAdded ||
    connectedOrder?.isReviewAdded
  );
  const sellerRevieweeId =
    mainOrderData?.seller?.id ||
    mainOrderData?.seller?.sellerId ||
    mainOrderData?.seller?.userId ||
    (typeof mainOrderData?.seller === 'string' ? mainOrderData?.seller : null) ||
    mainOrderData?.sellerId ||
    mainOrderData?.sellerID ||
    mainOrderData?.quoteData?.sellerId ||
    mainOrderData?.sellerPo?.sellerId ||
    mainOrderData?.sellerOrderDetails?.find((item: any) => item?.sellerId)?.sellerId ||
    mainOrderData?.transxOrderDetails?.find((item: any) => item?.sellerId)?.sellerId ||
    orderData?.seller?.id ||
    orderData?.seller?.sellerId ||
    orderData?.seller?.userId ||
    (typeof orderData?.seller === 'string' ? orderData?.seller : null) ||
    orderData?.sellerId ||
    orderData?.sellerID ||
    orderData?.quoteData?.sellerId ||
    orderData?.sellerPo?.sellerId ||
    orderData?.sellerOrderDetails?.find((item: any) => item?.sellerId)?.sellerId ||
    orderData?.transxOrderDetails?.find((item: any) => item?.sellerId)?.sellerId;
  const ppdRevieweeId =
    mainOrderData?.ppd?.id ||
    mainOrderData?.ppdr?.id ||
    mainOrderData?.ppdId ||
    connectedOrder?.ppd?.id ||
    connectedOrder?.ppdr?.id ||
    connectedOrder?.ppdId ||
    orderData?.ppd?.id ||
    orderData?.ppdr?.id ||
    orderData?.ppdId;
  const hasDeliveryReviewTarget = Boolean(
    currentDeliveryReviewOrder?.transx?.id ||
    currentDeliveryReviewOrder?.transxId ||
    connectedTransxOrder?.transx?.id ||
    connectedTransxOrder?.transxId ||
    orderData?.transx?.id ||
    orderData?.transxId
  );
  const isTransxOnlyReviewFlow = Boolean(
    hasDeliveryReviewTarget && !sellerRevieweeId && !ppdRevieweeId
  );
  const ppdReviewAlreadySubmitted = Boolean(
    mainOrderData?.isPPDReviewAdded ||
    connectedOrder?.isPPDReviewAdded ||
    connectedOrder?.isReviewAdded
  );
  const finalReviewStep: 'delivery' | 'seller' | 'ppd' = isTransxOnlyReviewFlow
    ? 'delivery'
    : isBspgFlow
      ? 'ppd'
      : 'seller';
  const stepAfterDelivery: 'delivery' | 'seller' = isTransxOnlyReviewFlow
    ? 'delivery'
    : 'seller';
  const activeDisplayStep = displayReviewStep || reviewStep;
  const currentCarrierName =
    activeDisplayStep === 'ppd'
      ? ppdReviewMeta.businessName || ppdEntity?.businessName || 'PPD'
      : activeDisplayStep === 'seller'
        ? sellerReviewMeta.businessName || sellerEntity?.businessName || orderData?.title || 'Seller'
        : deliveryReviewMeta.businessName || orderData?.title || 'Transport Company';
  const currentCarrierAddress =
    activeDisplayStep === 'ppd'
      ? ppdReviewMeta.address ||
      formatAddress(ppdEntity?.address || mainOrderData?.pickupAddress || orderData?.pickupAddress)
      : activeDisplayStep === 'seller'
        ? sellerReviewMeta.address ||
        formatAddress(
          sellerEntity?.address ||
          mainOrderData?.deliveryAddress ||
          mainOrderData?.pickupAddress ||
          orderData?.pickupAddress
        )
        : deliveryReviewMeta.address || formatAddress(orderData.pickupAddress);
  const currentCarrierRating =
    activeDisplayStep === 'ppd'
      ? ppdReviewMeta.averageRating
      : activeDisplayStep === 'seller'
        ? sellerReviewMeta.averageRating
        : deliveryReviewMeta.averageRating;
  const filledStars =
    currentCarrierRating != null ? Math.floor(currentCarrierRating) : 0;
  const currentCardReviewSubmitted =
    activeDisplayStep === 'ppd'
      ? ppdReviewAlreadySubmitted
      : activeDisplayStep === 'seller'
        ? sellerReviewAlreadySubmitted
        : deliveryReviewAlreadySubmitted;
  const effectiveSubmittedSteps = {
    delivery: submittedReviewSteps.delivery || deliveryReviewAlreadySubmitted,
    seller:
      submittedReviewSteps.seller ||
      sellerReviewAlreadySubmitted ||
      isTransxOnlyReviewFlow,
  };
  const hasExistingReview = effectiveSubmittedSteps.delivery;
  const allReviewStepsSubmitted =
    effectiveSubmittedSteps.delivery &&
    (isTransxOnlyReviewFlow ||
      (effectiveSubmittedSteps.seller &&
        (!isBspgFlow || ppdReviewAlreadySubmitted)));
  const pendingFollowupFromApi =
    effectiveSubmittedSteps.delivery &&
    ((!effectiveSubmittedSteps.seller && !!sellerRevieweeId) ||
      (isBspgFlow && !ppdReviewAlreadySubmitted));
  const isReviewFlowActive =
    !summaryOnly &&
    showReviewSection &&
    isDelivered &&
    (!hasExistingReview || shouldContinueSecondReview || pendingFollowupFromApi) &&
    !sellerReviewSubmitted;
  const isReviewAlreadySubmitted = sellerReviewSubmitted || allReviewStepsSubmitted;

  useEffect(() => {
    if (summaryOnly || !isDelivered || !reviewProgressStorageKey) return;
    if (isTransxOnlyReviewFlow) {
      try {
        window.localStorage.removeItem(reviewProgressStorageKey);
      } catch {
        // No-op: storage access can fail in restricted environments.
      }
      return;
    }
    try {
      const persisted = window.localStorage.getItem(reviewProgressStorageKey);
      if (!persisted) return;

      if (persisted === 'true') {
        // Backward-compat for older persisted state.
        setHasPendingFollowupReview(true);
        setReviewStep(stepAfterDelivery);
        setSubmittedReviewSteps({ delivery: true, seller: false });
        return;
      }

      const parsed = JSON.parse(persisted);
      if (parsed?.hasPendingFollowupReview) {
        const parsedDeliverySubmitted = !!parsed?.submittedReviewSteps?.delivery;
        const parsedSellerSubmitted =
          !!parsed?.submittedReviewSteps?.seller ||
          !!parsed?.submittedReviewSteps?.ppd;
        const parsedStep = parsed?.reviewStep as
          | 'delivery'
          | 'seller'
          | 'ppd'
          | undefined;
        const normalizedStep: 'delivery' | 'seller' | 'ppd' =
          parsedStep === 'ppd' && !parsedSellerSubmitted
            ? 'seller'
            : parsedStep === 'seller' && isBspgFlow && parsedSellerSubmitted
              ? 'ppd'
              : parsedStep || stepAfterDelivery;

        setHasPendingFollowupReview(true);
        setReviewStep(normalizedStep);
        setSubmittedReviewSteps({
          delivery: parsedDeliverySubmitted,
          seller: parsedSellerSubmitted,
        });
      }
    } catch {
      // No-op: storage access can fail in restricted environments.
    }
  }, [
    isBspgFlow,
    isDelivered,
    isTransxOnlyReviewFlow,
    reviewProgressStorageKey,
    stepAfterDelivery,
    summaryOnly,
  ]);

  useEffect(() => {
    if (summaryOnly || !showReviewSection) return;
    const nextSubmitted = {
      delivery: effectiveSubmittedSteps.delivery,
      seller: effectiveSubmittedSteps.seller,
    };
    if (
      nextSubmitted.delivery !== submittedReviewSteps.delivery ||
      nextSubmitted.seller !== submittedReviewSteps.seller
    ) {
      setSubmittedReviewSteps(nextSubmitted);
    }

    if (allReviewStepsSubmitted) {
      setSellerReviewSubmitted(true);
      setHasPendingFollowupReview(false);
      return;
    }

    if (pendingFollowupFromApi) {
      setHasPendingFollowupReview(true);
      if (!effectiveSubmittedSteps.seller && !!sellerRevieweeId) {
        setReviewStep('seller');
      } else if (isBspgFlow && !ppdReviewAlreadySubmitted) {
        setReviewStep('ppd');
      }
      return;
    }

    if (!effectiveSubmittedSteps.delivery) {
      setReviewStep('delivery');
    }
  }, [
    allReviewStepsSubmitted,
    effectiveSubmittedSteps.delivery,
    effectiveSubmittedSteps.seller,
    isBspgFlow,
    isTransxOnlyReviewFlow,
    pendingFollowupFromApi,
    ppdReviewAlreadySubmitted,
    sellerRevieweeId,
    showReviewSection,
    submittedReviewSteps.delivery,
    submittedReviewSteps.seller,
    summaryOnly,
  ]);

  // Format IDs
  const formatRfqId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    const idStr = String(id);
    return idStr.startsWith('RFQ') ? idStr : `RFQ${idStr.slice(-6)}`;
  };

  const formatQuoteId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    const idStr = String(id);
    return idStr.startsWith('QT') ? idStr : `QT${idStr.slice(-8)}`;
  };

  const formatPoId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    const idStr = String(id);
    return idStr.startsWith('PO') ? idStr : `PO${idStr.slice(-7)}`;
  };

  // Get IDs - handle both sellerPo and transxPo structures
  const rfqId = formatRfqId(
    orderData.sellerPo?.rfqId || orderData.transxPo?.rfqId || rfqData?.id
  );
  const quotationId = formatQuoteId(
    orderData.sellerPo?.quoteId || orderData.transxPo?.quoteId || quoteData?.id
  );
  const poIdFormatted = formatPoId(
    orderData.sellerPo?.poId ||
    orderData.transxPo?.bstPOId ||
    orderData.transxPo?.ppdPOId ||
    orderData.mainOrderId ||
    poId
  );

  // Format dates
  const quotationDate = orderData.createdAt || rfqData?.createdAt || '';
  const formattedQuotationDate = quotationDate
    ? moment(quotationDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  const buyerAcceptedDate = orderData.updatedAt || orderData.createdAt || '';
  const formattedBuyerAcceptedDate = buyerAcceptedDate
    ? moment(buyerAcceptedDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Estimated delivery - use pickupDate or calculate from estimateTime
  const estimatedDelivery = orderData.pickupDate
    ? moment(orderData.pickupDate).format('DD MMM YYYY')
    : quoteData?.estimateTime
      ? moment(orderData.createdAt)
        .add(quoteData.estimateTime, 'days')
        .format('DD MMM YYYY')
      : 'N/A';

  // Pricing - handle transxOrderDetails structure
  const currency = orderData.currency || '$';
  const productQuotePrice =
    quoteData?.productQuotePrice ||
    orderData.item?.price ||
    orderData.subTotal ||
    0;
  const totalEstimatedValue =
    quoteData?.overallPrice ||
    orderData.total ||
    (orderData.subTotal || 0) +
    (orderData.taxTotal || 0) +
    (orderData.paymentFees || 0);

  // Driver and Vehicle information
  const assignedDriver =
    orderData.assignedDriver || orderData.driverData?.driverName || 'N/A';
  const vehicle =
    orderData.assignedVehicleNo ||
    orderData.vehicleData?.assignedVehicleNumber ||
    'N/A';

  // Map packageDetails to boxes array (extract packageName)
  const boxes =
    packageDetails && Array.isArray(packageDetails) && packageDetails.length > 0
      ? packageDetails
        .map(
          (pkg: any) =>
            pkg.packageName || `cargo${pkg.transxId || ''}-${pkg.id || ''}`
        )
        .filter(Boolean)
      : [];

  const handleTrackOrder = () => {
    window.location.href = `/app/active-order/track-order?id=${orderData?.id}`;
  };

  // Pending action: on this order (transx) or on any transxOrderDetails child when main order is passed
  const hasPendingAction =
    orderData?.pendingAction === true ||
    orderData?.transxOrderDetails?.some(
      (t: { pendingAction?: boolean }) => t?.pendingAction === true
    );

  return (
    <>
      {/* Pending Action Section - Show when pendingAction is true (this order or in transxOrderDetails) */}
      {hasPendingAction && orderData?.orderStatus !== 'DELIVERED' && !showChangeSection && (
        <div className={styles.pendingActionSection}>
          <div className={styles.pendingActionHeader}>
            <div className={styles.pendingActionInfo}>
              <div className={styles.pendingActionOrderId}>
                PO{orderData?.id || poId}
              </div>
              <div className={styles.pendingActionTitle}>
                {orderData?.title || 'Order'}
              </div>
            </div>
            <div className={styles.pendingActionButtons}>
              <button
                className={styles.changeButton}
                onClick={() => {
                  const rfqId = orderData?.transxPo?.rfqId;
                  if (rfqId && onDisconnect && onChangeRFQ) {
                    setPendingOrderDataForChange(orderData);
                    setShowDisconnectModal(true);
                  } else if (onChangeRFQ) {
                    onChangeRFQ(orderData);
                  }
                }}
              >
                Change
              </button>
              <button
                className={styles.pendingActionButton}
                onClick={() => {
                  // Navigate to order page with the order ID
                  const orderIdToNavigate = orderData?.id || poId;
                  window.location.href = `/app/active-order/${orderIdToNavigate}?PoType=Transx`;
                }}
              >
                Pending Action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Connect PO/RFQ Section - Show when Change button is clicked */}
      {showChangeSection && (
        <div className={styles.changeSection}>
          <ThirdPartySection
            readyItems={readyItems || 0}
            rfqs={rfqs || []}
            getVendorName={getVendorName || (() => '--')}
            getBoxCount={getBoxCount || (() => 0)}
            pickupDate={mainOrderData?.pickupDate || orderData?.pickupDate}
            rfqloading={rfqloading || false}
            handleToggleSelect={handleToggleSelect || (() => { })}
            handleAssign={handleAssign || (() => { })}
            selectedRFQ={selectedRFQ || ''}
            isassigning={isassigning || false}
            searchTerm={searchTerm || ''}
            setSearchTerm={setSearchTerm || (() => { })}
            orderData={orderData}
          />
        </div>
      )}

      {/* Carrier Information Section - Only show when pendingAction is false and not in change mode */}
      {!hasPendingAction && !showChangeSection && (
        <div className={styles.carrierSection}>
          <div className={styles.carrierInfo}>
            <div className={styles.carrierLogo}>
              <svg viewBox="0 0 24 24" fill="none" className={styles.flameIcon}>
                <path
                  d="M12 2C8 2 6 5 6 8C6 10.5 7.5 12.5 9 14C10.5 15.5 12 17 12 19C12 17 13.5 15.5 15 14C16.5 12.5 18 10.5 18 8C18 5 16 2 12 2Z"
                  fill="url(#flameGradient)"
                />
                <defs>
                  <linearGradient
                    id="flameGradient"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#FF8C00" />
                    <stop offset="100%" stopColor="#FFD700" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div className={styles.carrierDetails}>
              <div className={styles.carrierHeader}>
                <h3 className={styles.carrierName}>
                  {currentCarrierName}
                </h3>
                <div className={styles.ratingStars}>
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={`star-${i}`}
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill={i < filledStars ? '#FFB800' : '#E5E7EB'}
                      className={styles.starIcon}
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
              </div>
              <p className={styles.carrierAddress}>
                {currentCarrierAddress}
              </p>
            </div>
          </div>
          <div className={styles.carrierActions}>
            {isInTransitStatus ? (
              <div className="d-flex align-items-center gap-2">
                <button
                  className={styles.secondaryButton}
                  onClick={handleTrackOrder}
                >
                  Track Order
                </button>
                <button
                  className={styles.primaryButton}
                  onClick={() => setShowAcceptModal(true)}
                >
                  Accept Order
                </button>
              </div>
            ) : isOnHold ? (
              <button
                className={styles.startProcessingButton}
                onClick={onStartProcessing}
                disabled={isProcessing}
              >
                {isProcessing ? 'Processing...' : 'Start Processing'}
              </button>
            ) : orderData?.orderStatus === 'DELIVERED' ? (
              <>
                {summaryOnly ? (
                  currentCardReviewSubmitted ? (
                    <button
                      className={styles.successButton}
                    >
                      Feedback Submitted
                    </button>
                  ) : null
                ) : isReviewFlowActive ? (
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className={styles.primaryButton}
                      onClick={async () => {
                        if (reviewStep === 'delivery') {
                          if (submittedReviewSteps.delivery) {
                            setReviewStep(stepAfterDelivery);
                            return;
                          }
                          const deliverySaved =
                            await deliveryRatingSectionRef.current?.submitFeedback();
                          if (deliverySaved) {
                            const currentDeliveryReviewId = getReviewRecordId(
                              currentDeliveryReviewOrder
                            );
                            if (currentDeliveryReviewId) {
                              setCompletedDeliveryReviewIds((prev) =>
                                prev.includes(currentDeliveryReviewId)
                                  ? prev
                                  : [...prev, currentDeliveryReviewId]
                              );
                            }

                            await refetchConnectedOrders?.();
                            if (pendingDeliveryReviewQueue.length > 1) {
                              setReviewStep('delivery');
                              return;
                            }

                            const nextSubmitted = {
                              ...submittedReviewSteps,
                              delivery: true,
                            };
                            if (isTransxOnlyReviewFlow) {
                              setSubmittedReviewSteps(nextSubmitted);
                              setSellerReviewSubmitted(true);
                              setHasPendingFollowupReview(false);
                              try {
                                window.localStorage.removeItem(reviewProgressStorageKey);
                              } catch {
                                // No-op: storage access can fail in restricted environments.
                              }
                              if (refetchOrderDetails) {
                                refetchOrderDetails();
                              }
                              return;
                            }
                            const nextStep = stepAfterDelivery;
                            setSubmittedReviewSteps(nextSubmitted);
                            setHasPendingFollowupReview(true);
                            setReviewStep(nextStep);
                            persistReviewProgress(nextStep, nextSubmitted);
                          }
                          return;
                        }

                        if (reviewStep === 'seller' && isBspgFlow) {
                          if (!sellerRevieweeId) {
                            const nextStep: 'ppd' = 'ppd';
                            const nextSubmitted = {
                              ...submittedReviewSteps,
                            };
                            setHasPendingFollowupReview(true);
                            setReviewStep(nextStep);
                            persistReviewProgress(nextStep, nextSubmitted);
                            return;
                          }
                          if (submittedReviewSteps.seller) {
                            setReviewStep('ppd');
                            return;
                          }
                          const sellerSaved =
                            await sellerRatingSectionRef.current?.submitFeedback();
                          if (sellerSaved) {
                            const nextSubmitted = {
                              ...submittedReviewSteps,
                              seller: true,
                            };
                            const nextStep: 'ppd' = 'ppd';
                            setSubmittedReviewSteps(nextSubmitted);
                            setHasPendingFollowupReview(true);
                            setReviewStep(nextStep);
                            persistReviewProgress(nextStep, nextSubmitted);
                          }
                          return;
                        }

                        if (reviewStep === 'ppd') {
                          const ppdSaved =
                            await ppdRatingSectionRef.current?.submitFeedback();
                          if (!ppdSaved) return;
                        } else {
                          const sellerSaved =
                            await sellerRatingSectionRef.current?.submitFeedback();
                          if (!sellerSaved) return;
                        }

                        setSellerReviewSubmitted(true);
                        setHasPendingFollowupReview(false);
                        try {
                          window.localStorage.removeItem(reviewProgressStorageKey);
                        } catch {
                          // No-op: storage access can fail in restricted environments.
                        }
                        if (refetchOrderDetails) {
                          refetchOrderDetails();
                        }
                      }}
                    >
                      {reviewStep === finalReviewStep ? 'Submit' : 'Next'}
                    </button>
                  </div>
                ) : isReviewAlreadySubmitted ? (
                  <button className={styles.successButton}>
                    Feedback Submitted
                  </button>
                ) : (
                  null
                )}
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* Shipment Details Section - Only show when transxOrderDetails has data and not pending action and not in change mode */}
      {!hasPendingAction &&
        !showChangeSection &&
        orderData?.orderStatus === 'DELIVERED' &&
        isReviewFlowActive ? (
        <>
          <div style={{ display: reviewStep === 'delivery' ? 'block' : 'none' }}>
            <SellerRatingSection
              key={`delivery-review-${currentDeliveryReviewOrder?.id || orderData?.id || poId || 'current'}`}
              ref={deliveryRatingSectionRef}
              orderData={currentDeliveryReviewOrder || orderData}
              target="Transx"
              reviewType="Delivery"
              orderFlow={reviewOrderFlow}
              resetOnSuccess={false}
              fetchReviewAfterSubmit={false}
            />
          </div>
          {hasPendingFollowupReview && isBspgFlow && (
            <div style={{ display: reviewStep === 'ppd' ? 'block' : 'none' }}>
              <SellerRatingSection
                ref={ppdRatingSectionRef}
                orderData={mainOrderData || orderData}
                target="Ppd"
                reviewType="Order"
                revieweeId={
                  mainOrderData?.ppd?.id ||
                  mainOrderData?.ppdr?.id ||
                  mainOrderData?.ppdId
                }
                commentsRequired={false}
                mediaRequired={false}
                commentsPlaceholder="Type your Comments (optional)"
                uploadNoteText="Attach any supporting document (optional) Note you can upload maximum 5 document"
                orderFlow={reviewOrderFlow}
                resetOnSuccess={false}
                fetchReviewAfterSubmit={isBspgFlow}
              />
            </div>
          )}
          {hasPendingFollowupReview && (
            <div style={{ display: reviewStep === 'seller' ? 'block' : 'none' }}>
              <SellerRatingSection
                ref={sellerRatingSectionRef}
                orderData={mainOrderData || orderData}
                target="Seller"
                reviewType={isBspgFlow ? 'Order' : 'Product'}
                revieweeId={sellerRevieweeId}
                productId={mainOrderData?.item?.id || orderData?.item?.id || null}
                commentsRequired={false}
                mediaRequired={false}
                commentsPlaceholder="Type your Comments (optional)"
                uploadNoteText="Attach any supporting document (optional) Note you can upload maximum 5 document"
                orderFlow={reviewOrderFlow}
                resetOnSuccess={false}
                fetchReviewAfterSubmit={!isBspgFlow}
              />
            </div>
          )}
        </>
      ) : !hasPendingAction && !showChangeSection ? (
        <>
          <div className={styles.shipmentDetails}>
            <div className={styles.detailsColumn}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>RFQ ID:</span>
                <span className={styles.detailValue}>{rfqId}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Quotation ID:</span>
                <span className={styles.detailValue}>{quotationId}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Quotation Date:</span>
                <span className={styles.detailValue}>
                  {formattedQuotationDate}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>PO ID:</span>
                <span className={styles.detailValue}>{poIdFormatted}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  Buyer Accepted Dated:
                </span>
                <span className={styles.detailValue}>
                  {formattedBuyerAcceptedDate}
                </span>
              </div>
            </div>
            <div className={styles.detailsColumn}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  Estimated Delivery (days):
                </span>
                <span className={styles.detailValue}>{estimatedDelivery}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  Product Quote Price ($):
                </span>
                <span className={styles.detailValue}>
                  {currency}{' '}
                  {productQuotePrice.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  Total Estimated Value ($):
                </span>
                <span className={styles.detailValue}>
                  {currency}{' '}
                  {totalEstimatedValue.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Assigned Drive:</span>
                <span className={styles.detailValue}>
                  {assignedDriver !== 'N/A' ? (
                    <a
                      href="#"
                      className={styles.driverLink}
                      onClick={(e) => e.preventDefault()}
                    >
                      {assignedDriver}
                    </a>
                  ) : (
                    assignedDriver
                  )}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Vehicle:</span>
                <span className={styles.detailValue}>{vehicle}</span>
              </div>
            </div>
          </div>
        </>
      ) : null}

      <ConfirmItemsModal
        open={showAcceptModal}
        boxes={boxes.length > 0 ? boxes : ['No packages available']}
        onClose={() => setShowAcceptModal(false)}
        onScanQr={() => {
          setShowAcceptModal(false);
          setShowQrModal(true);
        }}
      />

      {showQrModal && (
        <QRCodeModal
          onClose={() => setShowQrModal(false)}
          setshowNftReceivedCard={setshowNftReceivedCard}
          setFlyDown={setFlyDown}
          transxOrderId={orderData?.id}
          displaydata={orderData}
        />
      )}
      {showNftReceivedCard && (
        <NftReceivedCard
          flipped={flipped}
          setFlipped={setFlipped}
          vanished={vanished}
          setVanished={setVanished}
          initial={initial}
          setInitial={setInitial}
          refetchData={() => {
            refetchOrderDetails();
          }}
          order={orderData}
          id={orderData?.id}
          name={
            orderData?.PoType === 'Seller'
              ? orderData?.seller?.businessName
              : orderData?.PoType === 'Ppd'
                ? orderData?.ppd?.businessName
                : orderData?.PoType === 'Transx'
                  ? orderData?.transx?.businessName
                  : ''
          }
          setshowNftReceivedCard={setshowNftReceivedCard}
          isfly={isflyDown}
        />
      )}

      {/* Disconnect confirmation modal (Change button) */}
      {showDisconnectModal && (
        <ConfirmationModal
          title="Confirm Disconnect"
          subtitle="Are you sure you want to disconnect?"
          btnName1="Yes"
          btnName2="No"
          loading={disconnectLoading}
          onClose={() => {
            setShowDisconnectModal(false);
            setPendingOrderDataForChange(null);
          }}
          successHandler={async () => {
            if (!pendingOrderDataForChange?.transxPo?.rfqId || !onDisconnect || !onChangeRFQ) return;
            setDisconnectLoading(true);
            try {
              await onDisconnect(pendingOrderDataForChange.transxPo.rfqId);
              onChangeRFQ(pendingOrderDataForChange);
              setShowDisconnectModal(false);
              setPendingOrderDataForChange(null);
            } catch {
              // Toast handled by parent
            } finally {
              setDisconnectLoading(false);
            }
          }}
        />
      )}
    </>
  );
}
