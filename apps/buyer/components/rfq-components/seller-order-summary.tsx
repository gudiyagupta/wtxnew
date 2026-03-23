'use client';

import React, { useEffect, useRef, useState } from 'react';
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

type ReviewStep = 'delivery' | 'ppd' | 'seller';

const buildReviewRecordKey = (
  step: ReviewStep,
  item: any,
  fallbackId = ''
) => `${step}:${getReviewRecordId(item, fallbackId)}`;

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

const isReviewPendingForStep = (item: any, step: ReviewStep) => {
  if (!item) {
    return false;
  }

  if (step === 'delivery') {
    if (item?.isReviewAdded === false || item?.isTransxReviewAdded === false) {
      return true;
    }

    return false;
  }

  if (step === 'ppd') {
    if (item?.isReviewAdded === false || item?.isPPDReviewAdded === false) {
      return true;
    }

    return false;
  }

  return item?.isReviewAdded === false;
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
  const [reviewStep, setReviewStep] = useState<ReviewStep>('delivery');
  const [sellerReviewSubmitted, setSellerReviewSubmitted] = useState(false);
  const [completedReviewRecordIds, setCompletedReviewRecordIds] = useState<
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
  const reviewOrderFlow = isBspgFlow ? 'BSPG' : 'BSG';
  const persistReviewProgress = (
    nextCompletedIds: string[],
    nextStep?: ReviewStep
  ) => {
    if (!reviewProgressStorageKey) {
      return;
    }

    try {
      window.localStorage.setItem(
        reviewProgressStorageKey,
        JSON.stringify({
          completedReviewRecordIds: nextCompletedIds,
          reviewStep: nextStep || reviewStep,
        })
      );
    } catch {
      // No-op: storage access can fail in restricted environments.
    }
  };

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
  const getTransxRevieweeId = (record: any) =>
    record?.transx?.id ||
    record?.transxId ||
    record?.transxID ||
    null;
  const getSellerRevieweeId = (record: any) =>
    record?.seller?.id ||
    record?.seller?.sellerId ||
    record?.seller?.userId ||
    (typeof record?.seller === 'string' ? record?.seller : null) ||
    record?.sellerId ||
    record?.sellerID ||
    record?.quoteData?.sellerId ||
    record?.sellerPo?.sellerId ||
    record?.sellerOrderDetails?.find((item: any) => item?.sellerId)?.sellerId ||
    record?.transxOrderDetails?.find((item: any) => item?.sellerId)?.sellerId ||
    null;
  const getPpdRevieweeId = (record: any) =>
    record?.ppd?.id ||
    record?.ppdr?.id ||
    record?.ppdId ||
    record?.ppdID ||
    null;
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
  const connectedSellerOrders = Array.isArray(connectedOrdersData?.sellerOrders)
    ? connectedOrdersData.sellerOrders
    : [];
  const connectedTransxOrders = Array.isArray(connectedOrdersData?.transxOrders)
    ? connectedOrdersData.transxOrders
    : [];
  const connectedSellerOrder =
    connectedSellerOrders.find((item: any) => matchesOrderRecord(item)) ||
    connectedSellerOrders[0] ||
    null;
  const connectedTransxOrder =
    connectedTransxOrders.find((item: any) => matchesOrderRecord(item)) ||
    connectedTransxOrders[0] ||
    null;
  const primaryDeliveryReviewOrder = connectedTransxOrder || orderData || null;
  const primarySellerReviewOrder =
    connectedSellerOrder || connectedOrder || mainOrderData || orderData || null;
  const primaryPpdReviewOrder =
    connectedOrder || mainOrderData || orderData || null;
  const sellerRevieweeId = getSellerRevieweeId(primarySellerReviewOrder);
  const ppdRevieweeId = getPpdRevieweeId(primaryPpdReviewOrder);
  const deliveryReviewCandidates =
    connectedTransxOrders.length > 0
      ? connectedTransxOrders
      : getTransxRevieweeId(primaryDeliveryReviewOrder)
        ? [primaryDeliveryReviewOrder]
        : [];
  const sellerReviewCandidates =
    connectedSellerOrders.length > 0
      ? connectedSellerOrders
      : sellerRevieweeId
        ? [primarySellerReviewOrder]
        : [];
  const ppdReviewCandidates = ppdRevieweeId ? [primaryPpdReviewOrder] : [];
  const completedReviewIdSet = new Set(completedReviewRecordIds);
  const buildPendingReviewItems = (items: any[] = [], step: ReviewStep) => {
    const seenIds = new Set<string>();

    return items.reduce(
      (acc: Array<{ key: string; record: any }>, item: any, index: number) => {
        if (!isReviewPendingForStep(item, step)) {
          return acc;
        }

        const recordKey = buildReviewRecordKey(
          step,
          item,
          `pending-${step}-${index}`
        );
        if (seenIds.has(recordKey) || completedReviewIdSet.has(recordKey)) {
          return acc;
        }

        seenIds.add(recordKey);
        acc.push({
          key: recordKey,
          record: item,
        });
        return acc;
      },
      []
    );
  };
  const pendingDeliveryReviewQueue = buildPendingReviewItems(
    deliveryReviewCandidates,
    'delivery'
  );
  const pendingSellerReviewQueue = buildPendingReviewItems(
    sellerReviewCandidates,
    'seller'
  );
  const pendingPpdReviewQueue = buildPendingReviewItems(
    ppdReviewCandidates,
    'ppd'
  );
  const pendingReviewSequence = [
    ...pendingDeliveryReviewQueue.map((item) => ({
      ...item,
      step: 'delivery' as ReviewStep,
      target: 'Transx' as const,
      reviewType: 'Delivery' as const,
      revieweeId: getTransxRevieweeId(item.record),
      productId: null,
      fetchReviewAfterSubmit: false,
    })),
    ...pendingSellerReviewQueue.map((item) => ({
      ...item,
      step: 'seller' as ReviewStep,
      target: 'Seller' as const,
      reviewType: 'Product' as const,
      revieweeId: getSellerRevieweeId(item.record),
      productId:
        item.record?.item?.id ||
        mainOrderData?.item?.id ||
        orderData?.item?.id ||
        null,
      fetchReviewAfterSubmit: !isBspgFlow,
    })),
    ...pendingPpdReviewQueue.map((item) => ({
      ...item,
      step: 'ppd' as ReviewStep,
      target: 'Ppd' as const,
      reviewType: 'Order' as const,
      revieweeId: getPpdRevieweeId(item.record),
      productId: null,
      fetchReviewAfterSubmit: isBspgFlow,
    })),
  ];
  const currentReviewQueueItem =
    showReviewSection && pendingReviewSequence.length > 0
      ? pendingReviewSequence[0]
      : null;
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
  const deliveryDisplayOrder =
    currentReviewQueueItem?.step === 'delivery'
      ? currentReviewQueueItem.record
      : pendingDeliveryReviewQueue[0]?.record || primaryDeliveryReviewOrder || orderData;
  const sellerDisplayOrder =
    currentReviewQueueItem?.step === 'seller'
      ? currentReviewQueueItem.record
      : pendingSellerReviewQueue[0]?.record || primarySellerReviewOrder || mainOrderData || orderData;
  const ppdDisplayOrder =
    currentReviewQueueItem?.step === 'ppd'
      ? currentReviewQueueItem.record
      : pendingPpdReviewQueue[0]?.record || primaryPpdReviewOrder || mainOrderData || orderData;
  const deliveryReviewMeta = resolveReviewMeta(
    deliveryDisplayOrder || orderData,
    'transx',
    orderData?.title || 'Transport Company'
  );
  const sellerReviewMeta = resolveReviewMeta(
    sellerDisplayOrder || mainOrderData || orderData,
    'seller',
    orderData?.title || 'Seller'
  );
  const ppdReviewMeta = resolveReviewMeta(
    ppdDisplayOrder || mainOrderData || orderData,
    'ppd',
    'PPD'
  );
  const hasDeliveryReviewTarget = deliveryReviewCandidates.length > 0;
  const hasSellerReviewTarget = sellerReviewCandidates.length > 0;
  const hasPpdReviewTarget = ppdReviewCandidates.length > 0;
  const activeDisplayStep =
    displayReviewStep || currentReviewQueueItem?.step || reviewStep;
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
  const deliveryReviewAlreadySubmitted =
    hasDeliveryReviewTarget && pendingDeliveryReviewQueue.length === 0;
  const sellerReviewAlreadySubmitted =
    hasSellerReviewTarget && pendingSellerReviewQueue.length === 0;
  const ppdReviewAlreadySubmitted =
    hasPpdReviewTarget && pendingPpdReviewQueue.length === 0;
  const currentCardReviewSubmitted =
    activeDisplayStep === 'ppd'
      ? ppdReviewAlreadySubmitted
      : activeDisplayStep === 'seller'
        ? sellerReviewAlreadySubmitted
        : deliveryReviewAlreadySubmitted;
  const hasAnyReviewTarget =
    hasDeliveryReviewTarget || hasSellerReviewTarget || hasPpdReviewTarget;
  const hasPendingReviews = pendingReviewSequence.length > 0;
  const isReviewFlowActive =
    !summaryOnly &&
    showReviewSection &&
    isDelivered &&
    hasPendingReviews &&
    !sellerReviewSubmitted;
  const isReviewAlreadySubmitted =
    sellerReviewSubmitted || (hasAnyReviewTarget && !hasPendingReviews);
  const isLastPendingReview = pendingReviewSequence.length <= 1;

  useEffect(() => {
    setSellerReviewSubmitted(false);
    setCompletedReviewRecordIds([]);
    if (summaryOnly || !reviewProgressStorageKey) return;

    try {
      const persisted = window.localStorage.getItem(reviewProgressStorageKey);
      if (!persisted) return;

      const parsed = JSON.parse(persisted);
      if (Array.isArray(parsed?.completedReviewRecordIds)) {
        setCompletedReviewRecordIds(
          parsed.completedReviewRecordIds.filter((value: unknown) =>
            typeof value === 'string' && value.trim()
          )
        );
      }
      if (
        parsed?.reviewStep === 'delivery' ||
        parsed?.reviewStep === 'seller' ||
        parsed?.reviewStep === 'ppd'
      ) {
        setReviewStep(parsed.reviewStep);
      }
    } catch {
      // No-op: storage access can fail in restricted environments.
    }
  }, [reviewProgressStorageKey, summaryOnly]);

  useEffect(() => {
    if (summaryOnly || !showReviewSection || !currentReviewQueueItem?.step) return;
    if (reviewStep !== currentReviewQueueItem.step) {
      setReviewStep(currentReviewQueueItem.step);
    }
  }, [
    currentReviewQueueItem?.step,
    reviewStep,
    showReviewSection,
    summaryOnly,
  ]);

  useEffect(() => {
    if (summaryOnly || !showReviewSection) return;

    if (hasPendingReviews) {
      if (sellerReviewSubmitted) {
        setSellerReviewSubmitted(false);
      }
      return;
    }

    if (hasAnyReviewTarget) {
      setSellerReviewSubmitted(true);
      if (reviewProgressStorageKey) {
        try {
          window.localStorage.removeItem(reviewProgressStorageKey);
        } catch {
          // No-op: storage access can fail in restricted environments.
        }
      }
    }
  }, [
    hasAnyReviewTarget,
    hasPendingReviews,
    reviewProgressStorageKey,
    sellerReviewSubmitted,
    showReviewSection,
    summaryOnly,
  ]);

  // Format IDs
  const formatRfqId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    return String(id).replace(/^RFQ/i, '');
  };

  const formatQuoteId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    return String(id).replace(/^QT/i, '').slice(-8);
  };

  const formatPoId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    return String(id).replace(/^PO/i, '');
  };

  const currentOrderIds = [
    orderData?.transxPo?.rfqId,
    orderData?.transxId,
    orderData?.transxOrderId,
    orderData?.transxPo?.transxOrderId,
    orderData?.id,
  ]
    .map((value) => String(value || '').trim())
    .filter(Boolean);
  const matchedPackageDetail = Array.isArray(packageDetails)
    ? packageDetails.find((pkg: any) =>
      [pkg?.transxId, pkg?.transxOrderId]
        .map((value) => String(value || '').trim())
        .filter(Boolean)
        .some((value) => currentOrderIds.includes(value))
    )
    : null;

  // Get IDs - handle both sellerPo and transxPo structures
  const rfqId = formatRfqId(
    orderData.sellerPo?.rfqId || orderData.transxPo?.rfqId || rfqData?.id
  );
  const quotationId = formatQuoteId(
    orderData.sellerPo?.quoteId || orderData.transxPo?.quoteId || quoteData?.id
  );
  const poIdFormatted = formatPoId(
    matchedPackageDetail?.transxOrderId ||
    orderData?.transxOrderId ||
    orderData?.transxPo?.transxOrderId ||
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
                        if (!currentReviewQueueItem) {
                          return;
                        }

                        const activeRatingSectionRef =
                          currentReviewQueueItem.step === 'ppd'
                            ? ppdRatingSectionRef
                            : currentReviewQueueItem.step === 'seller'
                              ? sellerRatingSectionRef
                              : deliveryRatingSectionRef;
                        const reviewSaved =
                          await activeRatingSectionRef.current?.submitFeedback();
                        if (!reviewSaved) {
                          return;
                        }

                        const nextCompletedReviewIds = currentReviewQueueItem.key
                          ? completedReviewRecordIds.includes(currentReviewQueueItem.key)
                            ? completedReviewRecordIds
                            : [...completedReviewRecordIds, currentReviewQueueItem.key]
                          : completedReviewRecordIds;
                        setCompletedReviewRecordIds(nextCompletedReviewIds);

                        const hasMorePendingReviews = pendingReviewSequence.length > 1;
                        const nextStep = pendingReviewSequence[1]?.step;

                        if (hasMorePendingReviews && nextStep) {
                          setReviewStep(nextStep);
                          persistReviewProgress(nextCompletedReviewIds, nextStep);
                        } else if (reviewProgressStorageKey) {
                          setSellerReviewSubmitted(true);
                          try {
                            window.localStorage.removeItem(reviewProgressStorageKey);
                          } catch {
                            // No-op: storage access can fail in restricted environments.
                          }
                        } else {
                          setSellerReviewSubmitted(true);
                        }

                        await refetchConnectedOrders?.();

                        if (!hasMorePendingReviews) {
                          await refetchOrderDetails?.();
                        }
                      }}
                    >
                      {isLastPendingReview ? 'Submit' : 'Next'}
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
          {currentReviewQueueItem?.step === 'delivery' && (
          <div style={{ display: reviewStep === 'delivery' ? 'block' : 'none' }}>
            <SellerRatingSection
              key={`delivery-review-${currentReviewQueueItem.key}`}
              ref={deliveryRatingSectionRef}
              orderData={currentReviewQueueItem.record}
              target="Transx"
              reviewType="Delivery"
              orderFlow={reviewOrderFlow}
              resetOnSuccess={false}
              fetchReviewAfterSubmit={false}
            />
          </div>
          )}
          {currentReviewQueueItem?.step === 'ppd' && (
            <div style={{ display: reviewStep === 'ppd' ? 'block' : 'none' }}>
              <SellerRatingSection
                key={`ppd-review-${currentReviewQueueItem.key}`}
                ref={ppdRatingSectionRef}
                orderData={currentReviewQueueItem.record}
                target="Ppd"
                reviewType="Order"
                revieweeId={currentReviewQueueItem.revieweeId}
                commentsRequired={false}
                mediaRequired={false}
                commentsPlaceholder="Type your Comments (optional)"
                uploadNoteText="Attach any supporting document (optional) Note you can upload maximum 5 document"
                orderFlow={reviewOrderFlow}
                resetOnSuccess={false}
                fetchReviewAfterSubmit={currentReviewQueueItem.fetchReviewAfterSubmit}
              />
            </div>
          )}
          {currentReviewQueueItem?.step === 'seller' && (
            <div style={{ display: reviewStep === 'seller' ? 'block' : 'none' }}>
              <SellerRatingSection
                key={`seller-review-${currentReviewQueueItem.key}`}
                ref={sellerRatingSectionRef}
                orderData={currentReviewQueueItem.record}
                target="Seller"
                reviewType={currentReviewQueueItem.reviewType}
                revieweeId={currentReviewQueueItem.revieweeId}
                productId={currentReviewQueueItem.productId}
                commentsRequired={false}
                mediaRequired={false}
                commentsPlaceholder="Type your Comments (optional)"
                uploadNoteText="Attach any supporting document (optional) Note you can upload maximum 5 document"
                orderFlow={reviewOrderFlow}
                resetOnSuccess={false}
                fetchReviewAfterSubmit={currentReviewQueueItem.fetchReviewAfterSubmit}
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
