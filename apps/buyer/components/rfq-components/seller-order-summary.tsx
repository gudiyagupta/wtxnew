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
import ShipmentDetailsCard from 'apps/buyer/components/common/shipment-details-card';
import {
  areAllConnectedOrderReviewsSubmitted,
  parseReviewFlagValue,
} from './connected-order-utils';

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
  bottomContent?: React.ReactNode;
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
    item?.transxOrderId,
    item?.transxId,
    item?.sellerId,
    item?.mainOrderId,
  ]
    .map((value) => String(value || '').trim())
    .find(Boolean) || fallbackId;

const getReviewCandidateIds = (item: any) =>
  [
    item?.id,
    item?.poId,
    item?.orderId,
    item?.transxOrderId,
    item?.transxId,
    item?.transxID,
    item?.sellerId,
    item?.mainOrderId,
  ]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

const getReviewPendingState = (item: any, step: ReviewStep) => {
  const reviewAddedFlag = parseReviewFlagValue(item?.isReviewAdded);
  if (reviewAddedFlag !== null) {
    return reviewAddedFlag === false;
  }

  if (step === 'delivery') {
    const transxReviewFlag = parseReviewFlagValue(item?.isTransxReviewAdded);
    if (transxReviewFlag !== null) {
      return transxReviewFlag === false;
    }
  }

  if (step === 'ppd') {
    const ppdReviewFlag = parseReviewFlagValue(item?.isPPDReviewAdded);
    if (ppdReviewFlag !== null) {
      return ppdReviewFlag === false;
    }
  }

  return true;
};

const isReviewPendingForStep = (
  item: any,
  step: ReviewStep
) => {
  if (!item) {
    return false;
  }

  return getReviewPendingState(item, step);
};

const formatDisplayDateTime = (value?: string | null) => {
  if (!value) {
    return 'N/A';
  }

  const parsed = moment(value);
  return parsed.isValid() ? parsed.format('MMM DD, YYYY h:mm A') : 'N/A';
};

const formatDisplayStatus = (value?: string | null) => {
  const normalizedValue = String(value || '').trim();

  if (!normalizedValue) {
    return 'N/A';
  }

  return normalizedValue
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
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
  bottomContent,
}: SellerOrderSummaryProps) {
  if (!orderData) return null;

  const getTrimmedText = (value: any): string =>
    typeof value === 'string' ? value.trim() : '';

  const hasAddressContent = (address: any): boolean => {
    if (!address) return false;

    if (Array.isArray(address)) {
      return address.some((item) => hasAddressContent(item));
    }

    if (typeof address === 'string') {
      return address.trim().length > 0;
    }

    return [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode,
      address.postalCode,
    ].some((value) => getTrimmedText(value).length > 0);
  };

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
  // Pickup legs handed to another party keep their own in-transit status
  // (IN_TRANSIT_PPD / IN_TRANSIT_BUYER). They were not treated as in transit at all,
  // which hid Track Order once the driver picked the shipment up in the BSPG flow.
  const isTrackableTransit =
    !isInTransitStatus &&
    (orderStatus === 'IN_TRANSIT_PPD' || orderStatus === 'IN_TRANSIT_BUYER');
  const isDelivered = orderData?.orderStatus === 'DELIVERED';
  const reviewFlowSignal = [
    isBspgFlow ? 'BSPG' : '',
    mainOrderData?.rfqType,
    mainOrderData?.sourcing,
    mainOrderData?.serviceType,
    mainOrderData?.title,
    mainOrderData?.description,
    orderData?.rfqType,
    orderData?.sourcing,
    orderData?.serviceType,
    orderData?.title,
    orderData?.description,
    connectedOrdersData?.order?.rfqType,
    connectedOrdersData?.order?.sourcing,
    connectedOrdersData?.order?.serviceType,
    connectedOrdersData?.order?.title,
    connectedOrdersData?.order?.description,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();
  const isBspgReviewFlow =
    reviewFlowSignal.includes('BSPG') ||
    reviewFlowSignal.includes('BSGP') ||
    reviewFlowSignal.includes('FINAL PICKUP FROM PPD') ||
    reviewFlowSignal.includes('BUYER > GOX');
    const resolveRatingOrderFlowFromPoType = (
      poType?: string | null
    ): 'BSG' | 'BSPG' | 'B2B' | null => {
      const normalized = String(poType || '').trim().toLowerCase();
      if (normalized === 'seller') return 'BSG';
      if (normalized === 'ppd') return 'BSPG';
      if (normalized === 'transx' || normalized === 'gox') return 'B2B';
      return null;
    };
    const primaryPoType =
      connectedOrdersData?.order?.poType ||
      connectedOrdersData?.order?.PoType ||
      mainOrderData?.poType ||
      mainOrderData?.PoType ||
      orderData?.poType ||
      orderData?.PoType;
  const reviewProgressStorageKey = !showReviewSection
    ? ''
    : `buyer:seller-review:pending:${orderData?.id || poId || ''}:${isBspgReviewFlow ? 'bspg' : 'default'}`;
    const reviewOrderFlow =
    resolveRatingOrderFlowFromPoType(primaryPoType) ??
    (isBspgReviewFlow ? 'BSPG' : 'BSG');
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
  const formatAddress = (address: any, emptyValue = 'N/A'): string => {
    if (!address) return emptyValue;
    if (Array.isArray(address)) {
      const firstAddressWithContent = address.find((item) =>
        hasAddressContent(item)
      );
      return formatAddress(firstAddressWithContent, emptyValue);
    }
    if (typeof address === 'string') {
      const trimmedAddress = address.trim();
      return trimmedAddress || emptyValue;
    }
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode || address.postalCode,
    ]
      .map((value) => getTrimmedText(value))
      .filter(Boolean);
    return parts.join(' ') || emptyValue;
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
  const hasReviewTargetForStep = (record: any, step: ReviewStep) => {
    if (step === 'delivery') {
      return Boolean(getTransxRevieweeId(record));
    }

    if (step === 'seller') {
      return Boolean(getSellerRevieweeId(record));
    }

    return Boolean(getPpdRevieweeId(record));
  };
  const findMatchedTransxOrderDetail = (item: any) => {
    const candidateIds = getReviewCandidateIds(item);
    const transxOrderDetails = Array.isArray(mainOrderData?.transxOrderDetails)
      ? mainOrderData.transxOrderDetails
      : [];

    return (
      transxOrderDetails.find((detail: any) =>
        getReviewCandidateIds(detail).some((detailId) =>
          candidateIds.includes(detailId)
        )
      ) || null
    );
  };
  const normalizeDeliveryReviewItem = (item: any) => {
    const matchedDetail = findMatchedTransxOrderDetail(item);

    if (!matchedDetail) {
      return item;
    }

    return {
      ...matchedDetail,
      ...item,
      isReviewAdded: item?.isReviewAdded ?? matchedDetail?.isReviewAdded,
      isTransxReviewAdded:
        item?.isTransxReviewAdded ?? matchedDetail?.isTransxReviewAdded,
    };
  };
  const matchesOrderRecord = (item: any) => {
    const candidateIds = getReviewCandidateIds(item);
    const currentIds = [
      orderData?.id,
      orderData?.poId,
      orderData?.orderId,
      orderData?.transxOrderId,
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
        const normalizedItem =
          step === 'delivery' ? normalizeDeliveryReviewItem(item) : item;

        if (!hasReviewTargetForStep(normalizedItem, step)) {
          return acc;
        }

        if (
          !isReviewPendingForStep(
            normalizedItem,
            step
          )
        ) {
          return acc;
        }

        const recordKey = buildReviewRecordKey(
          step,
          normalizedItem,
          `pending-${step}-${index}`
        );
        if (seenIds.has(recordKey) || completedReviewIdSet.has(recordKey)) {
          return acc;
        }

        seenIds.add(recordKey);
        acc.push({
          key: recordKey,
          record: normalizedItem,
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
      fetchReviewAfterSubmit: !isBspgReviewFlow,
    })),
    ...pendingPpdReviewQueue.map((item) => ({
      ...item,
      step: 'ppd' as ReviewStep,
      target: 'Ppd' as const,
      reviewType: 'Order' as const,
      revieweeId: getPpdRevieweeId(item.record),
      productId: null,
      fetchReviewAfterSubmit: isBspgReviewFlow,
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
    showReviewSection && currentReviewQueueItem?.step
      ? currentReviewQueueItem.step
      : displayReviewStep || reviewStep;
  const ratingSectionRef =
    activeDisplayStep === 'ppd'
      ? ppdRatingSectionRef
      : activeDisplayStep === 'seller'
        ? sellerRatingSectionRef
        : deliveryRatingSectionRef;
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
  const resolveFirstText = (values: any[] = []) =>
    values.map((value) => getTrimmedText(value)).find(Boolean) || '';
  const resolveFirstAddress = (values: any[] = []) =>
    values.map((value) => formatAddress(value, '')).find(Boolean) || '';
  const sellerCardHeaderMeta = {
    businessName: resolveFirstText([
      connectedSellerOrder?.seller?.businessName,
      connectedOrder?.seller?.businessName,
      mainOrderData?.seller?.businessName,
      orderData?.seller?.businessName,
      vendor?.businessName,
    ]),
    address: resolveFirstAddress([
      connectedSellerOrder?.seller?.address,
      connectedOrder?.seller?.address,
      mainOrderData?.seller?.address,
      orderData?.seller?.address,
      vendor?.address,
    ]),
  };
  const ppdCardHeaderMeta = {
    businessName: resolveFirstText([
      connectedOrder?.ppd?.businessName,
      connectedOrder?.ppdr?.businessName,
      mainOrderData?.ppd?.businessName,
      mainOrderData?.ppdr?.businessName,
      orderData?.ppd?.businessName,
      orderData?.ppdr?.businessName,
      vendor?.businessName,
    ]),
    address: resolveFirstAddress([
      connectedOrder?.ppd?.address,
      connectedOrder?.ppdr?.address,
      mainOrderData?.ppd?.address,
      mainOrderData?.ppdr?.address,
      orderData?.ppd?.address,
      orderData?.ppdr?.address,
      vendor?.address,
    ]),
  };
  const deliveryCardHeaderMeta = {
    businessName: resolveFirstText([
      orderData?.transx?.businessName,
      connectedTransxOrder?.transx?.businessName,
      mainOrderData?.transx?.businessName,
      vendor?.businessName,
      orderData?.title,
    ]),
    address: resolveFirstAddress([
      orderData?.transx?.address,
      connectedTransxOrder?.transx?.address,
      mainOrderData?.transx?.address,
      vendor?.address,
      getDeliveryAddress(),
      orderData?.pickupAddress,
    ]),
  };
  const defaultCardRole: ReviewStep =
    displayReviewStep ||
    (String(orderData?.poType || orderData?.PoType || '')
      .trim()
      .toLowerCase()
      .includes('seller')
      ? 'seller'
      : String(orderData?.poType || orderData?.PoType || '')
          .trim()
          .toLowerCase()
          .includes('ppd')
        ? 'ppd'
        : 'delivery');
  const activeCardHeaderMeta =
    activeDisplayStep === 'ppd'
      ? ppdCardHeaderMeta
      : activeDisplayStep === 'seller'
        ? sellerCardHeaderMeta
        : deliveryCardHeaderMeta;
  const settledCardHeaderMeta =
    defaultCardRole === 'ppd'
      ? ppdCardHeaderMeta
      : defaultCardRole === 'seller'
        ? sellerCardHeaderMeta
        : deliveryCardHeaderMeta;
  const deliveryReviewAlreadySubmitted =
    hasDeliveryReviewTarget && pendingDeliveryReviewQueue.length === 0;
  const sellerReviewAlreadySubmitted =
    hasSellerReviewTarget && pendingSellerReviewQueue.length === 0;
  const ppdReviewAlreadySubmitted =
    hasPpdReviewTarget && pendingPpdReviewQueue.length === 0;
  const hasAnyReviewTarget =
    hasDeliveryReviewTarget || hasSellerReviewTarget || hasPpdReviewTarget;
  const hasPendingReviews = pendingReviewSequence.length > 0;
  const isReviewFlowActive =
    showReviewSection &&
    isDelivered &&
    hasPendingReviews &&
    !sellerReviewSubmitted;
  const allRelatedReviewsSubmitted = areAllConnectedOrderReviewsSubmitted(
    connectedOrdersData,
    mainOrderData || orderData
  );
  const isReviewAlreadySubmitted =
    sellerReviewSubmitted || allRelatedReviewsSubmitted;
  const isLastPendingReview = pendingReviewSequence.length <= 1;
  const shouldHideDeliveredReviewActions =
    isDelivered && hasPendingReviews && !showReviewSection;
  const handleQueuedReviewSuccess = async () => {
    if (!currentReviewQueueItem) {
      refetchOrderDetails?.();
      return;
    }

    const nextCompletedReviewIds = completedReviewRecordIds.includes(
      currentReviewQueueItem.key
    )
      ? completedReviewRecordIds
      : [...completedReviewRecordIds, currentReviewQueueItem.key];
    const nextPendingReviewSequence = pendingReviewSequence.filter(
      (item) => item.key !== currentReviewQueueItem.key
    );
    const nextReviewStep = nextPendingReviewSequence[0]?.step || reviewStep;

    setCompletedReviewRecordIds(nextCompletedReviewIds);
    setReviewStep(nextReviewStep);

    if (nextPendingReviewSequence.length > 0) {
      persistReviewProgress(nextCompletedReviewIds, nextReviewStep);
    } else if (reviewProgressStorageKey) {
      try {
        window.localStorage.removeItem(reviewProgressStorageKey);
      } catch {
        // No-op: storage access can fail in restricted environments.
      }
    }

    if (nextPendingReviewSequence.length === 0) {
      setSellerReviewSubmitted(true);
    }

    await refetchConnectedOrders?.();
    if (nextPendingReviewSequence.length === 0) {
      refetchOrderDetails?.();
    }
  };

  useEffect(() => {
    setSellerReviewSubmitted(false);
    setCompletedReviewRecordIds([]);
    if (!reviewProgressStorageKey) return;

    try {
      window.localStorage.removeItem(reviewProgressStorageKey);
    } catch {
      // No-op: storage access can fail in restricted environments.
    }
  }, [reviewProgressStorageKey]);

  useEffect(() => {
    if (!showReviewSection || !currentReviewQueueItem?.step) return;
    if (reviewStep !== currentReviewQueueItem.step) {
      setReviewStep(currentReviewQueueItem.step);
    }
  }, [
    currentReviewQueueItem?.step,
    reviewStep,
    showReviewSection,
  ]);

  useEffect(() => {
    if (!showReviewSection) return;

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
  ]);

  // Prefer transport partner identity/address for the shipment header card.
  const carrierBusinessName =
    orderData?.transx?.businessName ||
    orderData?.transxOrderDetails?.[0]?.transx?.businessName ||
    orderData?.seller?.businessName ||
    vendor?.businessName ||
    orderData?.title ||
    'Transport Company';
  const carrierDisplayAddress = formatAddress(
    orderData?.transx?.address ||
      orderData?.transxOrderDetails?.[0]?.transx?.address ||
      orderData?.seller?.address ||
      vendor?.address ||
      getDeliveryAddress() ||
      orderData?.pickupAddress
  );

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
  // A transport (transx) card renders one entry of getOrder -> transxOrderDetails.
  // That entry's own `id` is its PO ID; `mainOrderId` on it points back at the parent
  // order, so falling through the generic chain below showed the parent PO instead.
  // Summary cards (which render the main/seller/ppd order itself) keep the old chain.
  const transxOrderDetailPoId =
    !summaryOnly &&
    orderData?.id &&
    orderData?.mainOrderId &&
    mainOrderData?.id &&
    String(orderData.mainOrderId).trim() === String(mainOrderData.id).trim() &&
    String(orderData.id).trim() !== String(mainOrderData.id).trim()
      ? String(orderData.id).trim()
      : '';

  const poIdFormatted = formatPoId(
    transxOrderDetailPoId ||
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
        .filter((pkg: any) => !pkg.isDeliveredToBuyer)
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
  const isHostMainOrderCard =
    summaryOnly ||
    (Boolean(orderData?.id) &&
      Boolean(mainOrderData?.id) &&
      String(orderData.id).trim() === String(mainOrderData.id).trim() &&
      Array.isArray(orderData?.transxOrderDetails) &&
      orderData.transxOrderDetails.length > 0);
  const hasPendingAction =
    (!isHostMainOrderCard &&
      orderData?.pendingAction === true) ||
    (!isHostMainOrderCard &&
      orderData?.transxOrderDetails?.some(
        (t: { pendingAction?: boolean }) => t?.pendingAction === true
      ));
  const canChangeTransport = !['DRIVER_CONFIRMED', 'PROCESSING', 'IN_TRANSIT', 'READY_FOR_PICKUP_BUYER', 'DELIVERED'].includes(
    orderData?.orderStatus
  );
  const pendingActionBusinessName =
    orderData?.transx?.businessName ||
    connectedTransxOrder?.transx?.businessName ||
    carrierBusinessName ||
    'N/A';
  const pendingActionExpectedDelivery = formatDisplayDateTime(
    orderData?.expectedDeliveryDate ||
      connectedTransxOrder?.expectedDeliveryDate ||
      orderData?.deliveryDate ||
      connectedTransxOrder?.deliveryDate
  );
  const pendingActionStatus = formatDisplayStatus(
    orderData?.orderStatus || connectedTransxOrder?.orderStatus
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
              <div className={styles.pendingActionMeta}>
                <div className={styles.pendingActionMetaItem}>
                  {pendingActionBusinessName}
                </div>
                <div className={styles.pendingActionMetaItem}>
                  {pendingActionExpectedDelivery}
                </div>
                <div className={styles.pendingActionMetaStatus}>
                  {pendingActionStatus}
                </div>
              </div>
            </div>
            <div className={styles.pendingActionButtons}>
              {canChangeTransport && (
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
              )}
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

      {/* Keep review header/button card intact, then show shipment card below */}
      {!hasPendingAction &&
      !showChangeSection &&
      isReviewFlowActive &&
      currentReviewQueueItem ? (
          <>
            <ShipmentDetailsCard
              businessName={activeCardHeaderMeta.businessName}
              address={activeCardHeaderMeta.address}
              isInTransitStatus={isInTransitStatus}
              isTrackableTransit={isTrackableTransit}
              isOnHold={isOnHold}
              isDelivered={orderData?.orderStatus === 'DELIVERED'}
              isReviewAdded={false}
              isProcessing={isProcessing}
              rfqId={rfqId}
              quotationId={quotationId}
              formattedQuotationDate={formattedQuotationDate}
              poIdFormatted={poIdFormatted}
              formattedBuyerAcceptedDate={formattedBuyerAcceptedDate}
              estimatedDelivery={estimatedDelivery}
              currency={currency}
              productQuotePrice={productQuotePrice}
              totalEstimatedValue={totalEstimatedValue}
              assignedDriver={assignedDriver}
              vehicle={vehicle}
              onTrackOrder={handleTrackOrder}
              onAcceptOrder={() => setShowAcceptModal(true)}
              onStartProcessing={onStartProcessing}
              onSubmitFeedback={() => {
                if (ratingSectionRef.current) {
                  void ratingSectionRef.current.submitFeedback();
                }
              }}
              showShipmentDetails={false}
              submitFeedbackLabel={isLastPendingReview ? 'Submit' : 'Next'}
              bottomContent={bottomContent}
            />
            <SellerRatingSection
              key={currentReviewQueueItem.key}
              ref={ratingSectionRef}
              orderData={currentReviewQueueItem.record}
              target={currentReviewQueueItem.target}
              reviewType={currentReviewQueueItem.reviewType}
              revieweeId={currentReviewQueueItem.revieweeId || undefined}
              productId={currentReviewQueueItem.productId}
              orderFlow={reviewOrderFlow}
              commentsRequired={false}
              mediaRequired={false}
              commentsPlaceholder="Type your Comments"
              uploadNoteText="Attach any supporting document Note you can upload maximum 5 document"
              onSuccess={() => {
                void handleQueuedReviewSuccess();
              }}
            />
          </>
        ) : (
          !hasPendingAction &&
          !showChangeSection && (
            <ShipmentDetailsCard
              businessName={settledCardHeaderMeta.businessName}
              address={settledCardHeaderMeta.address}
              isInTransitStatus={isInTransitStatus}
              isTrackableTransit={isTrackableTransit}
              isOnHold={isOnHold}
              isDelivered={orderData?.orderStatus === 'DELIVERED'}
              isReviewAdded={isReviewAlreadySubmitted}
              isProcessing={isProcessing}
              rfqId={rfqId}
              quotationId={quotationId}
              formattedQuotationDate={formattedQuotationDate}
              poIdFormatted={poIdFormatted}
              formattedBuyerAcceptedDate={formattedBuyerAcceptedDate}
              estimatedDelivery={estimatedDelivery}
              currency={currency}
              productQuotePrice={productQuotePrice}
              totalEstimatedValue={totalEstimatedValue}
              assignedDriver={assignedDriver}
              vehicle={vehicle}
              onTrackOrder={handleTrackOrder}
              onAcceptOrder={() => setShowAcceptModal(true)}
              onStartProcessing={onStartProcessing}
              onSubmitFeedback={() => {
                if (ratingSectionRef.current) {
                  void ratingSectionRef.current.submitFeedback();
                }
              }}
              useCompletionActionButtons={false}
              hideActions={shouldHideDeliveredReviewActions}
              bottomContent={bottomContent}
            />
          )
        )}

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
