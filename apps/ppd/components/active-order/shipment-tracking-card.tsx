'use client';

import React, { useState, forwardRef, type ReactNode, useEffect } from 'react';
import { Globe, Thermometer, Droplets, ExternalLink } from 'lucide-react';
import { useMutation, useQuery } from '@apollo/client';
import { CONFIRM_PICKUP_DATE, GET_CURRENT_ORDER_STATUS_BY_ORDER_ID } from 'apps/ppd/graphql/queries/new-rfq';
import {
  DynamicThirdPartyLogisticsAccordion,
  PpdStepper,
  getDsrCustodyStatus,
  canOpenDsrCustodyModal,
} from '@wtx/shared/ui';
import styles from './shipment-tracking-card.module.css';
import { UPDATE_ORDER_STATUS, UPDATE_PPD_PROCESSING } from 'apps/ppd/graphql/queries/new-rfq';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import toast from 'react-hot-toast';
import SellerRatingSection from './SellerRatingSection';
import PpdAdditionalProduct, { RfqTooltip } from './ppd-additional-product';
const CustomDateInput = forwardRef<HTMLInputElement, any>(
  ({ value, onClick, placeholder }, ref) => (
    <div className={styles.customDateInputWrapper} onClick={onClick}>
      <input
        ref={ref}
        type="text"
        value={value || ''}
        placeholder={placeholder}
        readOnly
        className={styles.dateInputField}
      />
    </div>
  )
);
CustomDateInput.displayName = 'CustomDateInput';

interface PackageDetail {
  packageName: string;
  transxId?: string;
  assignedAt?: string;
  unit?: string;
  length?: number;
  width?: number;
  weight?: number;
  height?: number;
  measurementUnit?: string;
}

interface TrackerInfo {
  trackerId?: string;
  name?: string;
  packageName?: string;
  temperature?: number;
  humidity?: number;
  lastUpdatedAt?: string;
}

interface TransxData {
  businessName?: string;
  address?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  phone?: string;
  email?: string;
}

interface DriverData {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

interface VehicleData {
  vehicleNumber?: string;
  vehicleType?: string;
}

type ShipmentTrackingRenderMode =
  | 'full'
  | 'headerAndStepperOnly'
  | 'contentOnly';

interface ShipmentTrackingCardProps {
  poId: string;
  transxOrderDetailsPoId?: string;
  orderStatus: string;
  orderId: string;
  rfqType: string;
  orderDetailsData?: any;
  connectedOrdersData?: any;
  refetchConnectedOrders?: () => Promise<any>;
  title?: string; // Transport company name
  transx?: TransxData;
  pickupAddress?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  driverData?: DriverData;
  vehicleData?: VehicleData;
  packageDetails?: PackageDetail[];
  trackerList?: TrackerInfo[];
  pickupDate?: string;
  nftHolder?: string;
  transxOrderDetails?: any;
  additionalRequiredProduct?: any;
  deliveryDate?: string;
  isAllItemsAdded?: any;
  onPostSecondaryMarket?: () => void;
  onStatusUpdate?: () => void;
  onShippingLabel?: () => void;
  onAddItems?: (rfqId?: string) => void;
  onGenerateQR?: () => void;
  onComm?: () => void;
  onOpenDsrCustodyModal?: () => void;
  transxPo?: {
    rfqId?: string;
    poId?: string;
    quoteId?: string;
  };
  showReviewSection?: boolean;
  renderMode?: ShipmentTrackingRenderMode;
  /** 'full' = entire card; 'headerAndStepperOnly' = header + stepper + status sections only; 'contentOnly' = carrier + shipment details only (for multi-transx single box) */
  variant?: 'full' | 'headerAndStepperOnly' | 'contentOnly';
  /** From transxOrderDetails: driver/vehicle fields (take precedence over driverData/vehicleData) */
  assignedDriverName?: string | null;
  assignedDriverPhone?: string | null;
  assignedVehicleNumber?: string | null;
  showBuyerTransportWaitingMessage?: boolean;
  /** When true (order is CANCELLED / CANCEL / DISPUTED) hide the status timeline
   *  and all operational sections/actions, keeping only the PO ID + custody header. */
  isCancelledOrDisputed?: boolean;
  tradeDocsSections?: React.ReactNode[];
}
const ppdSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  // 'On Hold',
  'Process',
  'Deliver to PPD',
  'Processing',
  'Ready To Pick-up',
  'In Transit',
  'Delivered',
];
const PPD_COMMUNICATION_STAGE_COUNT = 6;
export default function ShipmentTrackingCard({
  additionalRequiredProduct,
  transxOrderDetails,
  orderDetailsData,
  connectedOrdersData,
  poId,
  transxOrderDetailsPoId,
  nftHolder,
  orderStatus,
  orderId,
  rfqType,
  title,
  transx,
  pickupAddress,
  isAllItemsAdded,
  driverData,
  vehicleData,
  packageDetails = [],
  trackerList = [],
  pickupDate,
  deliveryDate,
  onPostSecondaryMarket,
  onStatusUpdate,
  onShippingLabel,
  onAddItems,
  onGenerateQR,
  onComm,
  onOpenDsrCustodyModal,
  transxPo,
  refetchConnectedOrders,
  showReviewSection = true,
  renderMode = 'full',
  variant = 'full',
  assignedDriverName,
  assignedDriverPhone,
  assignedVehicleNumber,
  showBuyerTransportWaitingMessage = false,
  isCancelledOrDisputed = false,
  tradeDocsSections,
}: ShipmentTrackingCardProps) {
  const [showItems, setShowItems] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmPickupDate] = useMutation(CONFIRM_PICKUP_DATE);

  // Date picker state
  // selectedDate drives the message text (pre-filled from the PO when Buyer supplies
  // materials); fieldDate is what the input itself shows, and only reflects a date the
  // user actively picks in this session — it never starts out holding an inherited value.
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [fieldDate, setFieldDate] = useState<Date | null>(null);
  const [isDateConfirmed, setIsDateConfirmed] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(true);
  const [isConfirmingDate, setIsConfirmingDate] = useState(false);
  const [updateOrderStatus] = useMutation(UPDATE_ORDER_STATUS);
  const [updateOrderStatusProcessing] = useMutation(UPDATE_PPD_PROCESSING);

  // Providers supplying the additional required products for this order
  const arpProviderSet = new Set(
    (additionalRequiredProduct ?? [])
      .map((p: any) => p?.provider)
      .filter(Boolean)
  );
  const hasBuyerProvider = arpProviderSet.has('Buyer');

  // The PO may already have a ready-for-pickup date confirmed on the server
  // (from an earlier session) — reflect that immediately instead of
  // re-prompting on every reload, regardless of who supplies the materials.
  useEffect(() => {
    if (pickupDate && !selectedDate) {
      const parsedPickupDate = new Date(pickupDate);
      if (!isNaN(parsedPickupDate.getTime())) {
        setSelectedDate(parsedPickupDate);
        setIsDateConfirmed(true);
        setShowDatePicker(false);
      }
    }
  }, [pickupDate, selectedDate]);
  // API: Get Current Order Status by RFQ ID
  const rfqId = transxPo?.rfqId;
  const { data: orderStatusData, refetch: refetchOrderStatus } = useQuery(
    GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
    {
      variables: {
        orderId: orderId || null,
      },
      fetchPolicy: 'network-only',
    }
  );

  // Get status and timeline from API or use prop
  const statusPayload = orderStatusData?.getCurrentOrderStatus?.data;
  const apiStatus = statusPayload?.orderStatus;
  const timeline = {
    ...statusPayload?.timeline,
    TotalInboundUnits: statusPayload?.TotalInboundUnits,
    InboundDelivered: statusPayload?.InboundDelivered,
    InboundInTransit: statusPayload?.InboundInTransit,
    TotalTransxUnits: statusPayload?.TotalTransxUnits,
    TransxDelivered: statusPayload?.TransxDelivered,
    TransxInTransit: statusPayload?.TransxInTransit,
    TransxReadyForPickUp: statusPayload?.TransxReadyForPickUp,
  };
  const statusToUse = apiStatus || orderStatus;

  const formatAddress = (
    address?: ShipmentTrackingCardProps['pickupAddress'] | any
  ): string => {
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
      address.zipCode || address.pincode || address.postalCode,
    ].filter(Boolean);
    return parts.join(' ') || 'N/A';
  };
  const toArray = (value: any) => {
    if (Array.isArray(value)) return value;
    if (value) return [value];
    return [];
  };

  const parseReviewFlagValue = (value: any): boolean | null => {
    if (typeof value === 'boolean') return value;

    if (typeof value === 'number') {
      if (value === 1) return true;
      if (value === 0) return false;
    }

    if (typeof value === 'string') {
      const normalizedValue = value.trim().toLowerCase();
      if (normalizedValue === 'true') return true;
      if (normalizedValue === 'false') return false;
    }

    return null;
  };

  const getReviewCandidateIds = (item: any) =>
    [
      item?.id,
      item?.poId,
      item?.orderId,
      item?.transxId,
      item?.transxID,
      item?.mainOrderId,
      item?.sellerId,
      item?.buyerId,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

  const findMatchedReviewRecord = (item: any, records: any[] = []) => {
    const candidateIds = getReviewCandidateIds(item);
    return (
      records.find((record) =>
        getReviewCandidateIds(record).some((recordId) => candidateIds.includes(recordId))
      ) || null
    );
  };

  const isPendingReview = (
    record: any,
    role: 'buyer' | 'seller' | 'transx'
  ) => {
    if (!record) {
      return false;
    }

    const reviewAddedFlag = parseReviewFlagValue(record?.isReviewAdded);
    if (reviewAddedFlag !== null) {
      return reviewAddedFlag === false;
    }

    if (role === 'transx') {
      const transxReviewFlag = parseReviewFlagValue(record?.isTransxReviewAdded);
      if (transxReviewFlag !== null) {
        return transxReviewFlag === false;
      }
    }

    return true;
  };

  const formatDriverName = () => {
    if (!driverData) return 'N/A';
    const firstName = driverData.firstName || '';
    const lastName = driverData.lastName || '';
    return `${firstName} ${lastName}`.trim() || 'N/A';
  };

  const formatVehicle = () => {
    if (!vehicleData) return 'N/A';
    const type = vehicleData.vehicleType || '';
    const number = vehicleData.vehicleNumber || '';
    return `${type} ${number}`.trim() || 'N/A';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return moment(dateString).format('DD MMM YYYY');
    } catch {
      return 'N/A';
    }
  };

  const displayDriverName = (assignedDriverName ?? formatDriverName()) === 'N/A' ? 'Not Assigned' : (assignedDriverName ?? formatDriverName()) || 'Not Assigned';
  const displayDriverPhone = assignedDriverPhone ?? driverData?.phone ?? 'N/A';
  const displayVehicleNumber = (assignedVehicleNumber ?? formatVehicle()) || 'N/A';

  // Check if order status is READY_FOR_PICKUP_SELLER
  const isReadyForPickupSeller = orderStatus === 'READY_FOR_PICKUP_PPD'|| orderStatus === 'READY_FOR_PICKUP';
  const isInTransit = orderStatus === 'IN_TRANSIT';
  const flowSignal = [
    rfqType,
    orderDetailsData?.rfqType,
    orderDetailsData?.sourcing,
    orderDetailsData?.serviceType,
    orderDetailsData?.title,
    orderDetailsData?.description,
    Array.isArray(orderDetailsData?.transxOrderDetails)
      ? orderDetailsData.transxOrderDetails[0]?.serviceType
      : orderDetailsData?.transxOrderDetails?.serviceType,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();
  const isBspgFlow =
    flowSignal.includes('BSPG') ||
    flowSignal.includes('BSGP') ||
    flowSignal.includes('FINAL PICKUP FROM PPD') ||
    flowSignal.includes('BUYER > GOX');
  const resolvedGoxRevieweeId = Array.isArray(transxOrderDetails)
    ? transxOrderDetails.find((item: any) => item?.transxId)?.transxId ||
    transxOrderDetails[0]?.transx?.id ||
    orderDetailsData?.transx?.id ||
    ''
    : transxOrderDetails?.transxId ||
    transxOrderDetails?.transx?.id ||
    orderDetailsData?.transx?.id ||
    '';
  const matchesOrderRecord = (item: any) => {
    const candidateIds = getReviewCandidateIds(item);
    const currentIds = [
      orderId,
      poId,
      orderDetailsData?.id,
      resolvedGoxRevieweeId,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

    return candidateIds.some((candidateId) => currentIds.includes(candidateId));
  };
  const connectedOrder = connectedOrdersData?.order || null;
  const sellerOrderDetails = toArray(orderDetailsData?.sellerOrderDetails);
  const transxOrderDetailsList = toArray(transxOrderDetails);
  const directBuyerOrders = Array.isArray(connectedOrdersData?.orders)
    ? connectedOrdersData.orders
    : toArray(connectedOrdersData?.orders);
  const connectedBuyerOrders = directBuyerOrders.length
    ? directBuyerOrders
    : Array.isArray(connectedOrder?.orders)
      ? connectedOrder.orders
      : connectedOrder?.orders
        ? toArray(connectedOrder.orders)
        : toArray(connectedOrder);
  const connectedBuyerOrder =
    connectedBuyerOrders.find((item: any) => matchesOrderRecord(item)) ||
    connectedBuyerOrders[0] ||
    connectedOrder ||
    null;
  const normalizedSellerOrders = Array.isArray(connectedOrdersData?.sellerOrders)
    ? connectedOrdersData.sellerOrders.map((item: any) => {
      const matchedDetail = findMatchedReviewRecord(item, sellerOrderDetails);
      if (!matchedDetail) {
        return item;
      }

      return {
        ...matchedDetail,
        ...item,
        isReviewAdded: item?.isReviewAdded ?? matchedDetail?.isReviewAdded,
      };
    })
    : [];
  const normalizedTransxOrders = Array.isArray(connectedOrdersData?.transxOrders)
    ? connectedOrdersData.transxOrders.map((item: any) => {
      const matchedDetail = findMatchedReviewRecord(item, transxOrderDetailsList);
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
    })
    : [];
  const connectedSellerOrder =
    normalizedSellerOrders.find((item: any) => matchesOrderRecord(item)) ||
    normalizedSellerOrders[0] ||
    null;
  const connectedTransxOrder =
    normalizedTransxOrders.find((item: any) => matchesOrderRecord(item)) ||
    normalizedTransxOrders[0] ||
    null;
  const matchedTransxOrderDetail =
    Array.isArray(transxOrderDetails)
      ? transxOrderDetails.find((item: any) => matchesOrderRecord(item)) || transxOrderDetails[0]
      : transxOrderDetails || null;
  const parsedDeliveryRating = Number(
    connectedTransxOrder?.averageRating ?? matchedTransxOrderDetail?.averageRating ?? NaN
  );
  const filledStars = Number.isFinite(parsedDeliveryRating)
    ? Math.max(0, Math.min(5, Math.floor(parsedDeliveryRating)))
    : 0;
  const buyerReviewAlreadySubmitted =
    Boolean(connectedBuyerOrder || connectedOrder || orderDetailsData) &&
    !isPendingReview(connectedBuyerOrder || connectedOrder || orderDetailsData, 'buyer');
  const sellerReviewAlreadySubmitted =
    Boolean(connectedSellerOrder || connectedOrder) &&
    !isPendingReview(connectedSellerOrder || connectedOrder, 'seller');
  const deliveryReviewAlreadySubmitted =
    Boolean(connectedTransxOrder || matchedTransxOrderDetail) &&
    !isPendingReview(connectedTransxOrder || matchedTransxOrderDetail, 'transx');
  const pendingTransxReviewCount = normalizedTransxOrders.filter((item: any) =>
    isPendingReview(item, 'transx')
  ).length;
  const pendingSellerReviewCount = normalizedSellerOrders.filter((item: any) =>
    isPendingReview(item, 'seller')
  ).length;
  const pendingBuyerReviewCount = isBspgFlow
    ? connectedBuyerOrders.filter((item: any) => isPendingReview(item, 'buyer')).length
    : 0;
  const hasConnectedReviewQueue =
    normalizedTransxOrders.length > 0 ||
    normalizedSellerOrders.length > 0 ||
    (isBspgFlow && connectedBuyerOrders.length > 0);
  const legacyReviewAlreadySubmitted =
    buyerReviewAlreadySubmitted &&
    sellerReviewAlreadySubmitted &&
    deliveryReviewAlreadySubmitted;
  const isReviewAlreadySubmitted = hasConnectedReviewQueue
    ? pendingTransxReviewCount + pendingSellerReviewCount + pendingBuyerReviewCount === 0
    : legacyReviewAlreadySubmitted;
  const deliveryCompanyName =
    connectedTransxOrder?.transx?.businessName ||
    title ||
    transx?.businessName ||
    'Transport Company';
  const deliveryCompanyAddress = formatAddress(
    transx?.address||
    connectedTransxOrder?.pickupAddress ||
    connectedTransxOrder?.deliveryAddress ||
    matchedTransxOrderDetail?.transx?.address ||
    pickupAddress
  );
  const shouldShowCarrierSection =
    !!transxOrderDetails &&
    (statusToUse !== 'DELIVERED' ||
      isReviewAlreadySubmitted ||
      !showReviewSection ||
      !connectedOrdersData);
  const resolvedRenderMode: ShipmentTrackingRenderMode =
    renderMode !== 'full' ? renderMode : variant;
  const showHeader =
    resolvedRenderMode === 'full' ||
    resolvedRenderMode === 'headerAndStepperOnly';
  const showContent =
    resolvedRenderMode === 'full' ||
    resolvedRenderMode === 'contentOnly';
  const isContentOnly = resolvedRenderMode === 'contentOnly';
  const isHeaderOnly = resolvedRenderMode === 'headerAndStepperOnly';
  const hasTransportDetails = Array.isArray(transxOrderDetails)
    ? transxOrderDetails.length > 0
    : Boolean(transxOrderDetails);
  const hasFedexConnection =
    orderDetailsData?.logisticsBy === 'ThirdParty' ||
    (Array.isArray(orderDetailsData?.fedexChildOrderMeta) &&
      orderDetailsData.fedexChildOrderMeta.length > 0);
  const shouldShowBuyerTransportWaitingText =
    !hasFedexConnection &&
    ((showBuyerTransportWaitingMessage && !isAllItemsAdded) ||
      (!isHeaderOnly &&
        (statusToUse === 'READY_FOR_PICKUP_PPD' || statusToUse === 'READY_FOR_PICKUP') &&
        !hasTransportDetails));
  const cardClassName = isContentOnly
    ? styles.shipmentCardContentOnly
    : isHeaderOnly
      ? styles.shipmentCardHeaderOnly
      : styles.shipmentCard;
  const dsrMacroStatus = getDsrCustodyStatus({
    context: 'ppd',
    orderStatus: statusToUse,
    orderData: orderDetailsData,
    connectedOrdersData,
    timeline,
    rfqType,
    title,
  });
  const canOpenDsrCustodyDetails = canOpenDsrCustodyModal(dsrMacroStatus);

  return (
    <div className={cardClassName}>
      {showHeader && (
        <>
          <div className={styles.cardHeader}>
            <h2 className={styles.poId}>PO {poId}</h2>
            {/* DSR Custody summary — shown alongside the PO ID even for
                cancelled / disputed orders (PO ID + custody header) */}
            <div className={styles.dsrCustodySummary}>
              <span className={styles.dsrCustodyLabel}>DSR Custody:</span>
              <span className={styles.dsrCustodyValue}>{dsrMacroStatus}</span>
              {onOpenDsrCustodyModal && canOpenDsrCustodyDetails ? (
                <button
                  type="button"
                  className={styles.dsrCustodyTrigger}
                  onClick={onOpenDsrCustodyModal}
                  aria-label="Open DSR custody details"
                >
                  <ExternalLink size={16} />
                </button>
              ) : null}
            </div>
          </div>

          {/* Progress Timeline & operational summaries — hidden for cancelled / disputed orders (guide §5) */}
          {!isCancelledOrDisputed && (
            <>
              <div className={styles.progressSection}>
                <PpdStepper
                  currentStatus={statusToUse}
                  timeline={timeline}
                  steps={ppdSteps}
                  communicationStageCount={PPD_COMMUNICATION_STAGE_COUNT}
                />
              </div>
              {(() => {
                type ARP = { provider?: string; orderStatus?: string | null; connectedOrder?: { orderStatus?: string } | null };
                const buyerMaterials = (additionalRequiredProduct ?? [] as ARP[]).filter(
                  (p: ARP) => p?.provider === 'Buyer'
                );
                const totalCount = buyerMaterials.length;
                if (totalCount === 0) return null;
                const deliveredCount = buyerMaterials.filter((p: ARP) =>
                  p?.orderStatus === 'DELIVERED' ||
                  p?.connectedOrder?.orderStatus === 'DELIVERED'
                ).length;
                if (deliveredCount === totalCount) return null;
                return (
                  <div className={styles.paymentVerifiedSection}>
                    <p className={styles.paymentVerifiedMessage}>
                      {deliveredCount} of {totalCount} materials have been delivered to you.
                    </p>
                  </div>
                );
              })()}
              {hasFedexConnection && (
                <DynamicThirdPartyLogisticsAccordion
                  orderData={orderDetailsData}
                  currentStatus={statusToUse}
                  tradeDocsSections={tradeDocsSections}
                  hideHeader
                />
              )}
            </>
          )}
        </>
      )}
      {showContent && !isCancelledOrDisputed && (
        <>
          {isContentOnly && <div className={styles.shipmentCardTopDivider} />}

      {/* Additional Required Products Section - Show when status is PROCESS */}
      {statusToUse === 'PROCESS' && (
        <PpdAdditionalProduct
          additionalRequiredProduct={additionalRequiredProduct}
          driverData={driverData}
          vehicleData={vehicleData}
        />
      )}

      {/* Date Selection Section - Show when status is OPEN */}
      {statusToUse === 'DELIVERED_TO_PPD' && (
        <div className={styles.paymentVerifiedSection}>
          <>
            <p className={styles.paymentVerifiedMessage}>
              Click Start Processing to begin processing this order.
            </p>

            <button
              className={styles.startProcessingButton}
              onClick={async () => {
                if (!orderId) {
                  toast.error('Order ID is required');
                  return;
                }

                setIsProcessing(true);
                try {
                  const { data } = await updateOrderStatusProcessing({
                    variables: {

                      poId: orderId,

                    },
                  });

                  if (!data?.updateOrderStatusProcessing?.success) {
                    toast.error(
                      data?.updateOrderStatusProcessing?.message ||
                      'Failed to update order status'
                    );
                  } else {
                    toast.success(
                      data?.updateOrderStatusProcessing?.message ||
                      'Order status updated to Processing'
                    );
                    // Refetch order status to update the tracker
                    await refetchOrderStatus();
                  }
                } catch (err: any) {
                  console.error('Error updating order status:', err);
                  toast.error(err?.message || 'Failed to update order status');
                } finally {
                  setIsProcessing(false);
                }
              }}
              disabled={isProcessing || !orderId}
            >
              {isProcessing ? 'Processing..' : 'Start Processing'}
            </button>
           </>
         </div>
       )}
      {statusToUse === 'PROCESSING' && (
        <div className={styles.paymentVerifiedSection}>
          {showDatePicker && !isDateConfirmed ? (
            <>
              <p className={styles.paymentVerifiedMessage}>
                {selectedDate
                  ? hasBuyerProvider
                    ? `You already set a ready for pickup on ${moment(
                        selectedDate
                      ).format('DD MMM YYYY')}.`
                    : `You set alert ready for pickup on ${moment(
                        selectedDate
                      ).format('DD MMM YYYY')}.`
                  : 'Please specify the date when the product will be ready for pickup'}
              </p>
              <DatePicker
                selected={fieldDate}
                onChange={(date: Date | null) => {
                  setFieldDate(date);
                  setSelectedDate(date);
                }}
                placeholderText="Change"
                dateFormat="yyyy-MM-dd"
                minDate={new Date()}
                customInput={<CustomDateInput />}
                wrapperClassName={styles.datePickerWrapper}
                 popperPlacement="bottom-start"
                popperProps={{
                  strategy: 'fixed',
                }}
              />
              <button
                className={styles.startProcessingButton}
                onClick={async () => {
                  if (!selectedDate) {
                    toast.error('Please select a date');
                    return;
                  }
                  if (!poId) {
                    toast.error('Order ID is required');
                    return;
                  }

                  setIsConfirmingDate(true);
                  try {
                    const formattedDate =
                      moment(selectedDate).format('YYYY-MM-DD');
                    const { data } = await confirmPickupDate({
                      variables: {
                        poId: poId,
                        pickupDate: formattedDate,
                      },
                    });

                    if (!data?.updatePickupDate?.success) {
                      toast.error(
                        data?.updatePickupDate?.message ||
                        'Failed to confirm pickup date'
                      );
                    } else {
                      toast.success(
                        data?.updatePickupDate?.message ||
                        'Pickup date confirmed successfully'
                      );
                      setIsDateConfirmed(true);
                      setShowDatePicker(false);
                      // Refetch order status to update the tracker
                      await refetchOrderStatus();
                      onStatusUpdate?.();
                    }
                  } catch (err: any) {
                    console.error('Error confirming pickup date:', err);
                    toast.error(
                      err?.message || 'Failed to confirm pickup date'
                    );
                  } finally {
                    setIsConfirmingDate(false);
                  }
                }}
                disabled={isConfirmingDate || !poId || !selectedDate}
              >
                {isConfirmingDate ? 'Confirming...' : 'Confirm'}
              </button>
            </>
          ) : (
            <>
              <p className={styles.paymentVerifiedMessage}>
                {selectedDate
                  ? `Pickup date confirmed: ${moment(selectedDate).format(
                    'DD MMM YYYY'
                  )}`
                  : 'Pickup date confirmed'}
              </p>
              <button
                className={styles.postSecondaryButton}
                onClick={() => {
                  setShowDatePicker(true);
                  setIsDateConfirmed(false);
                }}
                disabled={isProcessing}
              >
                Change
              </button>
              <button
                className={styles.startProcessingButton}
                onClick={async () => {
                  if (!poId) {
                    toast.error('Order ID is required');
                    return;
                  }

                  setIsProcessing(true);
                  try {
                    const { data } = await updateOrderStatus({
                      variables: {
                        poId: poId,
                      },
                    });

                    if (!data?.updateOrderStatus?.success) {
                      toast.error(
                        data?.updateOrderStatus?.message ||
                        'Failed to update order status'
                      );
                    } else {
                      toast.success(
                        data?.updateOrderStatus?.message ||
                        'Order status updated to Ready for Pickup'
                      );
                      // Refetch order status to update the tracker
                      await refetchOrderStatus();
                      // Call custom handler if provided

                      onStatusUpdate?.();
                    }
                  } catch (err: any) {
                    console.error('Error updating order status:', err);
                    toast.error(
                      err?.message || 'Failed to update order status'
                    );
                  } finally {
                    setIsProcessing(false);
                  }
                }}
                disabled={isProcessing || !poId}
              >
                {isProcessing ? 'Loading...' : 'Ready For Pick-up'}
              </button>
            </>
          )}
        </div>
      )}
      {shouldShowBuyerTransportWaitingText && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            Please wait. The buyer will arrange transport for this order.
          </p>
        </div>
      )}

      {/* Carrier Information Section - Show when transxOrderDetails has data and status is Ready For Pickup or In Transit */}
            {!isHeaderOnly && hasTransportDetails && (statusToUse === 'READY_FOR_PICKUP' ||
          statusToUse === 'READY_FOR_PICKUP_PPD' ||
          statusToUse === 'IN_TRANSIT') && (
        <>
          <div className={styles.carrierSection}>
            <div className={styles.carrierInfo}>
              <div className={styles.carrierLogo}>
                {matchedTransxOrderDetail?.transxImage ? (
                  <img
                    src={matchedTransxOrderDetail.transxImage}
                    alt={deliveryCompanyName}
                    className={styles.carrierLogoImage}
                  />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className={styles.flameIcon}
                  >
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
                )}
              </div>
              <div className={styles.carrierDetails}>
                <div className={styles.carrierHeader}>
                  <h3 className={styles.carrierName}>
                    {deliveryCompanyName}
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
                  {deliveryCompanyAddress}
                </p>
              </div>
            </div>
            <div className={styles.carrierActions}>
              {/* Show Add Items when status is READY_FOR_PICKUP_SELLER and no items added */}
              {isReadyForPickupSeller && !isAllItemsAdded && onAddItems && (
                <button
                  className={styles.actionButton}
                  onClick={() => onAddItems(transxPo?.rfqId)}
                >
                  Add Items
                </button>
              )}
              {isReadyForPickupSeller && isAllItemsAdded && onShippingLabel && (
                <button
                  className={styles.actionButton}
                  onClick={onShippingLabel}
                >
                  Shipping Label
                </button>
              )}
              {/* Show Generate QR when status is READY_FOR_PICKUP_SELLER and items are added */}
              {isReadyForPickupSeller && isAllItemsAdded && onGenerateQR && (
                <button
                  className={styles.generateQRButton}
                  onClick={onGenerateQR}
                >
                  Generate QR
                </button>
              )}
              {isInTransit && (
                <button
                  className={styles.actionButton}
                  // className={styles.primaryButton}
                  onClick={() => {
                    // Navigate to track order page
                    window.location.href = `/app/active-order/track-order?id=${orderId}`;
                  }}
                >
                  Track Order
                </button>
              )}
              {statusToUse === 'DELIVERED' && isReviewAlreadySubmitted && (
                <button className={styles.actionButton} disabled>
                  Feedback Submitted
                </button>
              )}

              {transxOrderDetails && (orderStatus === 'PAYMENT_INITIATED' || orderStatus === 'OPEN') && (
                <div className={styles.underProcessingBadge}>
                  <span className={styles.badgeText}>Under Processing</span>
                  <RfqTooltip
                    description="Waiting for buyer to initiate processing. Order will become active once buyer starts processing."
                  />
                </div>
              )}

              {/* <button className={styles.moreButton}>
                <MoreVertical size={16} />
              </button> */}
            </div>
          </div>

          {/* Shipment Details Section - Only show when transxOrderDetails has data */}
          <div className={styles.shipmentDetails}>
            <div className={styles.detailsColumn}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>PO ID</span>
             <span className={styles.detailValue}>
  {`PO${transxOrderDetailsPoId || poId}`}
</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Expected Pickup Date</span>
                <span className={styles.detailValue}>
                  {formatDate(pickupDate)}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  Expected Delivery Date
                </span>
                <span className={styles.detailValue}>
                  {formatDate(deliveryDate)}
                </span>
              </div>
            </div>
            <div className={styles.detailsColumn}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Assigned Driver</span>
                <span className={styles.detailValue}>
                  {displayDriverName}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Contact Number</span>
                <span className={styles.detailValue}>
                  {displayDriverPhone}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Vehicle</span>
                <span className={styles.detailValue}>{displayVehicleNumber}</span>
              </div>
            </div>
          </div>

          {orderDetailsData?.isInternational && (
            <div className={styles.internationalBadge}>
              <Globe size={13} />
              <span>International Shipment &mdash; {orderDetailsData?.pickupAddress?.country || 'N/A'} &rarr; {orderDetailsData?.deliveryAddress?.[0]?.country || 'N/A'}</span>
            </div>
          )}
        </>
      )}
      {statusToUse === 'DELIVERED' && showReviewSection && (
        <>
          <SellerRatingSection
            orderId={orderDetailsData?.id || orderId}
            orderFlow={rfqType}
            orderDetailsData={orderDetailsData}
            connectedOrdersData={connectedOrdersData}
            refetchConnectedOrders={refetchConnectedOrders}
            buyerRevieweeId={
              connectedBuyerOrder?.buyer?.id ||
              connectedBuyerOrder?.buyerId ||
              orderDetailsData?.buyer?.id ||
              orderDetailsData?.buyerId
            }
            sellerRevieweeId={orderDetailsData?.seller?.id || orderDetailsData?.sellerId}
            goxRevieweeId={resolvedGoxRevieweeId}
            buyerCompanyName={
              connectedBuyerOrder?.buyer?.businessName ||
              connectedBuyerOrder?.buyer?.fullName ||
              connectedBuyerOrder?.buyer?.name ||
              orderDetailsData?.buyer?.businessName ||
              orderDetailsData?.buyer?.fullName ||
              orderDetailsData?.buyer?.name ||
              'Buyer Company Pvt. LTD'
            }
            buyerCompanyAddress={formatAddress(
              connectedBuyerOrder?.deliveryAddress ||
              connectedBuyerOrder?.pickupAddress ||
              orderDetailsData?.pickupAddress ||
              pickupAddress
            )}
            buyerCompanyImage={connectedBuyerOrder?.buyer?.image || orderDetailsData?.buyer?.image}
            sellerCompanyName={
              orderDetailsData?.seller?.businessName ||
              orderDetailsData?.seller?.name ||
              'Quanta Farm Pvt. LTD'
            }
            sellerCompanyAddress={formatAddress(
              orderDetailsData?.deliveryAddress || orderDetailsData?.pickupAddress
            )}
            sellerCompanyImage={orderDetailsData?.seller?.image}
            goxCompanyName={deliveryCompanyName || 'CITY Transport Pvt. LTD'}
            goxCompanyAddress={deliveryCompanyAddress}
            goxCompanyImage={matchedTransxOrderDetail?.transxImage}
          />
        </>
      )}
      {!isHeaderOnly && hasTransportDetails && packageDetails?.length > 0 && (
        <div className={styles.viewItemsSection}>
          {/* Items Table */}
          {showItems && (
            <div className={styles.itemsTableContainer}>
              <table className={styles.itemsTable}>
                <thead>
                  <tr>
                    <th>Box</th>
                    <th>Tracker Info</th>
                    <th>Temperature</th>
                    <th>Last Update</th>
                  </tr>
                </thead>
                <tbody>
                  {packageDetails && packageDetails.length > 0 ? (
                    packageDetails.map((pkg, index) => {
                      // Find matching tracker info for this package
                      const trackerInfo = trackerList?.find(
                        (tracker) => tracker.packageName === pkg.packageName
                      );

                      const formatLastUpdate = (dateString?: string) => {
                        if (!dateString) return '--';
                        try {
                          return moment(dateString).format('h:mm A D MMM YYYY ').replace(/,/g, '');
                        } catch {
                          return '--';
                        }
                      };

                      // Only show temperature/humidity if trackerInfo exists
                      const hasTemperature =
                        trackerInfo?.temperature !== undefined &&
                        trackerInfo?.temperature !== null;
                      const hasHumidity =
                        trackerInfo?.humidity !== undefined &&
                        trackerInfo?.humidity !== null;
                      const lastUpdateValue =
                        trackerInfo?.lastUpdatedAt || pkg.assignedAt;

                      return (
                        <tr key={index}>
                          <td className={styles.boxCell}>
                            {pkg.packageName || '--'}
                          </td>
                          <td className={styles.trackerCell}>
                            {trackerInfo?.trackerId || pkg.transxId || '--'}
                          </td>
                          <td className={styles.tempDateCell}>
                            {hasTemperature || hasHumidity ? (
                              <div className={styles.tempHumidityCell}>
                                {hasTemperature && (
                                  <span className={styles.tempHumidityItem}>
                                    <Thermometer
                                      size={16}
                                      className={styles.inlineIcon}
                                    />
                                    {trackerInfo.temperature} °C
                                  </span>
                                )}
                                {hasHumidity && trackerInfo && (
                                  <span className={styles.tempHumidityItem}>
                                    <Droplets
                                      size={16}
                                      className={styles.inlineIcon}
                                    />
                                    {trackerInfo.humidity?.toFixed(2)}%
                                  </span>
                                )}
                              </div>
                            ) : (
                              '--'
                            )}
                          </td>
                          <td className={styles.lastUpdateCell}>
                            {lastUpdateValue
                              ? formatLastUpdate(lastUpdateValue)
                              : '--'}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        style={{
                          textAlign: 'center',
                          padding: '20px',
                          color: '#667085',
                        }}
                      >
                        No package details available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          {(statusToUse == 'READY_FOR_PICKUP_PPD' ||
         statusToUse ==  'READY_FOR_PICKUP' ||
            statusToUse == 'IN_TRANSIT' ||
            statusToUse == 'DELIVERED_TO_PPD') && (
              <button
                className={styles.viewItemsLink}
                onClick={() => setShowItems(!showItems)}
              >
                {showItems ? 'Close Items' : 'View Items'}
              </button>
            )}
        </div>
      )}
        </>
      )}
    </div>
  );

}

/** Wrapper to show multiple transx details in one card (one stepper, repeated content blocks) */
export function ShipmentTrackingCardGroupWrapper({ children }: { children: ReactNode }) {
  return <div className={styles.shipmentCard}>{children}</div>;
}
