'use client';

import React, { useState, useEffect, useRef, forwardRef, useMemo } from 'react';
import {
  ExternalLink,
  Globe,
  MoreVertical,
  Thermometer,
  Droplets,
  Info,
} from 'lucide-react';
import { useMutation, useQuery } from '@apollo/client';
import {
  GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
  // GET_CURRENT_TRANSX_ORDER_STATUS,
  CONFIRM_PICKUP_DATE,
} from 'apps/seller/graphql/queries/new-rfq';
import {
  OrderStatusStepper,
  DynamicThirdPartyLogisticsAccordion,
  getDsrCustodyStatus,
  getSellerBspgDsrCustodyStatus,
  canOpenDsrCustodyModal,
} from '@wtx/shared/ui';
import styles from './shipment-tracking-card.module.css';
import { UPDATE_ORDER_STATUS } from 'apps/seller/graphql/queries/order';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import { DATEPICKER_ICON } from 'apps/seller/assets';
import toast from 'react-hot-toast';
import SellerRatingSection from './SellerRatingSection';
import Image from 'next/image';
import {
  buildPendingReviewQueue,
  getReviewCandidateIds,
  getUniqueOrderRecords,
  hasReviewTargetForStep,
  isReviewSubmittedForStep,
} from './review-utils';
const CustomDateInput = forwardRef<HTMLInputElement, any>(
  ({ value, onClick, placeholder }, ref) => (
    <div className={styles.customDateInputWrapper} onClick={onClick}>
      <img
        src={
          typeof DATEPICKER_ICON === 'string'
            ? DATEPICKER_ICON
            : DATEPICKER_ICON?.src
        }
        alt="datePicker"
        className={styles.calendarIconLeft}
      />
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

export type ShipmentTrackingRenderMode =
  | 'full'
  | 'headerAndStepperOnly'
  | 'contentOnly';

interface ShipmentTrackingCardProps {
  poId: string;
  orderStatus: string;
  orderId: string;
  refetchOrder?: () => void;
  refetchConnectedOrders?: () => Promise<any>;
  rfqType: string;
  title?: string; // Transport company name
  transx?: TransxData;
  /** When 'headerAndStepperOnly', renders only header + order status stepper + third party accordion.
   *  When 'contentOnly', renders carrier/shipment sections without header/stepper (for consolidated multi-order UI). */
  renderMode?: ShipmentTrackingRenderMode;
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
  transxOrderDetails?: any;
  packageDetails?: PackageDetail[];
  trackerList?: TrackerInfo[];
  pickupDate?: string;
  nftHolder?: string;
  deliveryDate?: string;
  isAllItemsAdded?: any;
  onPostSecondaryMarket?: () => void;
  onStatusUpdate?: () => void;
  onShippingLabel?: () => void;
  onAddItems?: (rfqId?: string) => void;
  onGenerateQR?: () => void;
  onComm?: () => void;
  transxPo?: {
    rfqId?: string;
    poId?: string;
    quoteId?: string;
  };
  productImage?: string; // Product image URL from extraImage array
  orderDetailsData?: any;
  connectedOrdersData?: any;
  onOpenDsrCustodyModal?: () => void;
  /** When true (order is CANCELLED / CANCEL / DISPUTED) hide the status timeline
   *  and all operational sections/actions, keeping only the PO ID + custody header. */
  isCancelledOrDisputed?: boolean;
  tradeDocsSections?: React.ReactNode[];
}

export default function ShipmentTrackingCard({
  poId,
  orderDetailsData,
  connectedOrdersData,
  nftHolder,
  orderStatus,
  transxOrderDetails,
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
  refetchOrder,
  refetchConnectedOrders,
  onPostSecondaryMarket,
  onStatusUpdate,
  onShippingLabel,
  onAddItems,
  onGenerateQR,
  onComm,
  transxPo,
  productImage,
  renderMode = 'full',
  onOpenDsrCustodyModal,
  isCancelledOrDisputed = false,
  tradeDocsSections,
}: ShipmentTrackingCardProps) {
  const [showItems, setShowItems] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReviewSubmittedLocal, setIsReviewSubmittedLocal] = useState(false);
  const [updateOrderStatus] = useMutation(UPDATE_ORDER_STATUS);
  const [confirmPickupDate] = useMutation(CONFIRM_PICKUP_DATE);

  // Date picker state
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDateConfirmed, setIsDateConfirmed] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(true);
  const [isConfirmingDate, setIsConfirmingDate] = useState(false);
  const [showPendingActionTooltip, setShowPendingActionTooltip] =
    useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);
  const infoIconRef = useRef<HTMLDivElement>(null);

  // Initialize selectedDate from pickupDate prop if available
  useEffect(() => {
    if (pickupDate) {
      try {
        const parsedDate = moment(pickupDate).toDate();
        if (parsedDate && !isNaN(parsedDate.getTime())) {
          setSelectedDate(parsedDate);
          setIsDateConfirmed(true);
          setShowDatePicker(false);
        }
      } catch (error) {
        console.error('Error parsing pickup date:', error);
      }
    } else {
      // Reset state if pickupDate is null
      setSelectedDate(null);
      setIsDateConfirmed(false);
      setShowDatePicker(true);
    }
  }, [pickupDate]);

  const isTransxOrder =
    orderDetailsData?.poType === 'Transx' ||
    transxOrderDetails?.poType === 'Transx' ||
    !!orderDetailsData?.transx ||
    !!transxOrderDetails?.transx;
  const { data: orderStatusData, refetch: refetchOrderStatusBase } = useQuery(
    GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
    {
      variables: {
        orderId: orderId || null,
      },
      skip: !orderId,
      fetchPolicy: 'network-only',
    }
  );
  // const { data: transxOrderStatusData, refetch: refetchTransxOrderStatusBase } =
  //   useQuery(GET_CURRENT_TRANSX_ORDER_STATUS, {
  //     variables: {
  //       orderId: orderId || null,
  //     },
  //     skip: !orderId || !isTransxOrder,
  //     fetchPolicy: 'network-only',
  //   });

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
  const refetchOrderStatus = () =>
    // isTransxOrder
    //   ? refetchTransxOrderStatusBase?.()
    //   :
    refetchOrderStatusBase?.();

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

  // Check if transxOrderDetails has data (transx, title, or transxOrderDetails object exists)
  // Also check orderDetailsData?.transxOrderDetails as fallback
  const hasTransxOrderDetails = !!orderDetailsData?.transxOrderDetails;

  // Check if there are transxOrderDetails (single or multiple)
  const hasTransxOrderDetailsArray =
    Array.isArray(orderDetailsData?.transxOrderDetails) &&
    orderDetailsData.transxOrderDetails.length > 0;

  // Check if there are multiple transxOrderDetails (array with length > 1)
  const hasMultipleTransxOrders =
    Array.isArray(orderDetailsData?.transxOrderDetails) &&
    orderDetailsData.transxOrderDetails.length > 1;
  const primaryTransxDetail = Array.isArray(
    orderDetailsData?.transxOrderDetails
  )
    ? orderDetailsData.transxOrderDetails[0]
    : null;
  const isPrimaryTransxReviewCard = !hasMultipleTransxOrders
    ? true
    : transxOrderDetails?.id && primaryTransxDetail?.id
    ? transxOrderDetails.id === primaryTransxDetail.id
    : transxOrderDetails === primaryTransxDetail;

  // Check if items are added (packageDetails has items)
  const hasItemsAdded = packageDetails && packageDetails.length > 0;

  // Check if order status is READY_FOR_PICKUP_SELLER
  const isReadyForPickupSeller = orderStatus === 'READY_FOR_PICKUP_SELLER';

  // Check if current transxOrderDetail status is PROCESSING
  const isTransxOrderProcessing =
    transxOrderDetails?.orderStatus === 'PROCESSING' ||
    transxOrderDetails?.orderStatus === 'READY_FOR_PICKUP_SELLER';

  // Check if current transxOrderDetail status is OPEN
  const isTransxOrderOpen = transxOrderDetails?.orderStatus === 'OPEN';

  // "Under Processing" covers the pre-active payment/open states. Prefer the
  // sub-order (transx) status, falling back to the main order status.
  const underProcessingStatus = (
    transxOrderDetails?.orderStatus ??
    orderStatus ??
    ''
  ).toUpperCase();
  const isUnderProcessing =
    underProcessingStatus === 'PAYMENT_INITIATED' ||
    underProcessingStatus === 'PAYMENT_PROCESSING' ||
    underProcessingStatus === 'PAYMENT_INITIALED' ||
    underProcessingStatus === 'OPEN';
  const matchesOrderRecord = (item: any) => {
    const candidateIds = getReviewCandidateIds(item);
    const currentIds = [
      transxOrderDetails?.id,
      transxOrderDetails?.transxId,
      orderId,
      poId,
      orderDetailsData?.id,
    ]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

    return candidateIds.some((candidateId) => currentIds.includes(candidateId));
  };
  const connectedOrder = connectedOrdersData?.order || null;
  const primaryBuyerReviewOrder = orderDetailsData || connectedOrder || null;
  const connectedTransxOrders = getUniqueOrderRecords(
    Array.isArray(connectedOrdersData?.transxOrders)
      ? connectedOrdersData.transxOrders
      : []
  );
  const connectedTransxOrder =
    connectedTransxOrders.find((item: any) => matchesOrderRecord(item)) ||
    connectedTransxOrders[0] ||
    null;
  const normalizeDeliveryReviewRecord = (item: any) => {
    const matchedDetail = Array.isArray(orderDetailsData?.transxOrderDetails)
      ? orderDetailsData.transxOrderDetails.find((detail: any) =>
          getReviewCandidateIds(detail).some((detailId) =>
            getReviewCandidateIds(item).includes(detailId)
          )
        )
      : null;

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
  const deliveryReviewCandidates =
    connectedTransxOrders.length > 0
      ? connectedTransxOrders
      : hasReviewTargetForStep(transxOrderDetails, 'delivery')
      ? [transxOrderDetails]
      : hasReviewTargetForStep(orderDetailsData, 'delivery')
      ? [orderDetailsData]
      : [];
  const pendingDeliveryReviewCount = buildPendingReviewQueue(
    deliveryReviewCandidates,
    'delivery',
    normalizeDeliveryReviewRecord
  ).length;
  const hasDeliveryReviewTarget = deliveryReviewCandidates.some((item) =>
    hasReviewTargetForStep(normalizeDeliveryReviewRecord(item), 'delivery')
  );
  const hasBuyerReviewTarget = hasReviewTargetForStep(
    primaryBuyerReviewOrder,
    'buyer'
  );
  const parsedDeliveryRating = Number(
    connectedTransxOrder?.averageRating ??
      transxOrderDetails?.averageRating ??
      NaN
  );
  const filledStars = Number.isFinite(parsedDeliveryRating)
    ? Math.max(0, Math.min(5, Math.floor(parsedDeliveryRating)))
    : 0;
  const buyerReviewAlreadySubmitted =
    !hasBuyerReviewTarget ||
    isReviewSubmittedForStep(primaryBuyerReviewOrder, 'buyer');
  const deliveryReviewAlreadySubmitted =
    !hasDeliveryReviewTarget || pendingDeliveryReviewCount === 0;
  const allReviewStepsSubmitted =
    buyerReviewAlreadySubmitted && deliveryReviewAlreadySubmitted;
  const isReviewAlreadySubmitted =
    isReviewSubmittedLocal || allReviewStepsSubmitted;
  const deliveryCompanyName =
    connectedTransxOrder?.transx?.businessName ||
    title ||
    transx?.businessName ||
    'Transport Company';
  const deliveryCompanyAddress = formatAddress(
    connectedTransxOrder?.pickupAddress ||
      connectedTransxOrder?.deliveryAddress ||
      pickupAddress
  );

  // Use transxOrderDetails status when transxOrderDetails exists (single or multiple), otherwise use main orderStatus
  const effectiveOrderStatus =
    hasTransxOrderDetailsArray && transxOrderDetails?.orderStatus
      ? transxOrderDetails.orderStatus
      : orderStatus;

  // Check if ready for pickup (for both single and multiple orders)
  const isReadyForPickup = hasTransxOrderDetailsArray
    ? effectiveOrderStatus === 'READY_FOR_PICKUP_SELLER' ||
      effectiveOrderStatus === 'PROCESSING' ||
      effectiveOrderStatus === 'DRIVER_CONFIRMED'
    : isReadyForPickupSeller || orderStatus === 'DRIVER_CONFIRMED';

  // Determine PO ID to display - use transxOrderDetails id when available, otherwise use prop poId
  const displayPoId =
    hasTransxOrderDetailsArray && transxOrderDetails?.id
      ? transxOrderDetails.id
      : poId;
  const showHeader =
    renderMode === 'full' || renderMode === 'headerAndStepperOnly';
  const showProgress =
    renderMode === 'full' || renderMode === 'headerAndStepperOnly';
  const showContent = renderMode === 'full' || renderMode === 'contentOnly';
  const isContentOnly = renderMode === 'contentOnly';
  const isHeaderOnly = renderMode === 'headerAndStepperOnly';
  const cardClassName = isContentOnly
    ? styles.shipmentCardContentOnly
    : isHeaderOnly
    ? styles.shipmentCardHeaderOnly
    : styles.shipmentCard;
  const hasSellerBspgLinkage = Boolean(
    orderDetailsData?.ppdId ||
      orderDetailsData?.ppdPo ||
      orderDetailsData?.ppd ||
      orderDetailsData?.materialsDeliveryAddress ||
      (Array.isArray(orderDetailsData?.additionalRequiredProduct) &&
        orderDetailsData.additionalRequiredProduct.length > 0) ||
      orderDetailsData?.transxPo?.bstPOId ||
      orderDetailsData?.transxPo?.connectedPPDPOId ||
      transxOrderDetails?.transxPo?.bstPOId ||
      transxOrderDetails?.transxPo?.connectedPPDPOId ||
      connectedOrdersData?.order?.ppdId ||
      connectedOrdersData?.order?.ppdPo ||
      connectedOrdersData?.order?.ppd ||
      connectedOrdersData?.order?.materialsDeliveryAddress ||
      (Array.isArray(connectedOrdersData?.order?.additionalRequiredProduct) &&
        connectedOrdersData.order.additionalRequiredProduct.length > 0)
  );
  const dsrMacroStatus = hasSellerBspgLinkage
    ? getSellerBspgDsrCustodyStatus({
        context: 'seller',
        orderStatus: statusToUse,
        orderData: orderDetailsData,
        connectedOrdersData,
        timeline,
        rfqType,
        title,
      })
    : getDsrCustodyStatus({
        context: 'seller',
        orderStatus: statusToUse,
        orderData: orderDetailsData,
        connectedOrdersData,
        timeline,
        rfqType,
        title,
      });
  const canOpenDsrCustodyDetails = canOpenDsrCustodyModal(dsrMacroStatus);
  const hasFedexThirdPartyShipment =
    (Array.isArray(orderDetailsData?.fedexTranxOrder) &&
      orderDetailsData.fedexTranxOrder.length > 0) ||
    [
      orderDetailsData?.thirdPartyServiceType,
      orderDetailsData?.serviceType,
      orderDetailsData?.transportedBy,
      ...(Array.isArray(orderDetailsData?.fedexChildOrderMeta)
        ? orderDetailsData.fedexChildOrderMeta.flatMap((item: any) => [
            item?.serviceType,
            item?.thirdPartyServiceType,
            item?.transportedBy,
          ])
        : []),
      ...(Array.isArray(orderDetailsData?.deliveryData)
        ? orderDetailsData.deliveryData.flatMap((delivery: any) => [
            delivery?.serviceType,
            delivery?.thirdPartyServiceType,
            delivery?.transportedBy,
          ])
        : []),
    ]
      .filter(Boolean)
      .some((value) => String(value).toUpperCase().includes('FEDEX'));
  const shouldShowThirdPartyAccordion =
    orderDetailsData?.logisticsBy === 'ThirdParty' || hasFedexThirdPartyShipment;

  return (
    <div className={cardClassName}>
      {showHeader && (
        <>
          {/* Header */}
          <div className={styles.cardHeader}>
            <h2 className={styles.poId}>PO&nbsp;{poId}</h2>
            {/* DSR Custody summary hidden for cancelled / disputed orders */}
            {!isCancelledOrDisputed && (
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
            )}
          </div>

          {/* Progress Timeline */}
           {!isCancelledOrDisputed && (
          <div className={styles.progressSection}>
            <OrderStatusStepper
              currentStatus={statusToUse}
              timeline={timeline}
            />
          </div>)}
          {/* Show below timeline when buyer arranges transport */}
          {isReadyForPickupSeller && !isAllItemsAdded &&
            !hasFedexThirdPartyShipment && (
            <div className={styles.paymentVerifiedSection}>
              <p className={styles.paymentVerifiedMessage}>
                Please wait while buyer arranges for transport
              </p>
            </div>
          )}
          {/* Show QR hint text below timeline on the left */}
          {isReadyForPickup && isAllItemsAdded && onGenerateQR && !hasMultipleTransxOrders && (
            <div className={styles.paymentVerifiedSection}>
              <p className={styles.paymentVerifiedMessage}>
                Please generate the QR to show for pickup or swipe card
              </p>
            </div>
          )}
          {shouldShowThirdPartyAccordion && (
            <DynamicThirdPartyLogisticsAccordion
              orderData={orderDetailsData}
              currentStatus={statusToUse}
              tradeDocsSections={tradeDocsSections}
            />
          )}
        </>
      )}
      {showContent && !isCancelledOrDisputed && (
        <>
          {isContentOnly && <div className={styles.shipmentCardTopDivider} />}
          {/* Payment Initiated - Show verification message */}
          {statusToUse === 'PAYMENT_INITIATED' && (
            <div className={styles.paymentVerifiedSection}>
              <p className={styles.paymentVerifiedMessage}>
                Payment is in verification process, Please wait it might take 1-2 days
              </p>
            </div>
          )}
          {/* Date Selection Section - Show when status is OPEN */}
          {effectiveOrderStatus === 'READY_FOR_PICKUP_SELLER' && !isAllItemsAdded &&
            !hasFedexThirdPartyShipment && (
            <div className={styles.paymentVerifiedSection}>
              <p className={styles.paymentVerifiedMessage}>
                Payment is in verification process, Please wait it might take
                1-2 days
              </p>
            </div>
          )}
          {/* Date Selection Section - Show when status is OPEN */}
          {/* {effectiveOrderStatus === 'READY_FOR_PICKUP_SELLER' &&
            !isAllItemsAdded &&
            !hasFedexThirdPartyShipment && (
              <div className={styles.paymentVerifiedSection}>
                <p className={styles.paymentVerifiedMessage}>
                  Please wait while buyer arranges for transport
                </p>
              </div>
            )} */}
          {statusToUse === 'PROCESSING' && (
            <div className={styles.paymentVerifiedSection}>
              {showDatePicker && !isDateConfirmed ? (
                <>
                  <p className={styles.paymentVerifiedMessage}>
                    Please specify the date when the product will be ready for
                    pickup
                  </p>
                  <DatePicker
                    selected={selectedDate}
                    onChange={(date: Date | null) => setSelectedDate(date)}
                    placeholderText="Select Date"
                    dateFormat="yyyy-MM-dd"
                    minDate={new Date()}
                    customInput={<CustomDateInput />}
                    wrapperClassName={styles.datePickerWrapper}
                  />
                  <button
                    className={styles.startProcessingButton}
                    onClick={async () => {
                      if (!selectedDate) {
                        toast.error('Please select a date');
                        return;
                      }
                      // Use transxOrderDetails id when available, otherwise use prop poId
                      const orderIdForApi =
                        hasTransxOrderDetailsArray && transxOrderDetails?.id
                          ? transxOrderDetails.id
                          : poId;

                      if (!orderIdForApi) {
                        toast.error('Order ID is required');
                        return;
                      }

                      setIsConfirmingDate(true);
                      try {
                        const formattedDate =
                          moment(selectedDate).format('YYYY-MM-DD');
                        const { data } = await confirmPickupDate({
                          variables: {
                            poId: orderIdForApi,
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
                          refetchOrder?.();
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
                    disabled={isConfirmingDate || !displayPoId || !selectedDate}
                  >
                    {isConfirmingDate ? 'Confirming...' : 'Confirm'}
                  </button>
                </>
              ) : (
                <>
                  <p className={styles.paymentVerifiedMessage}>
                    {selectedDate
                      ? `You have set the ready for pickup date as : ${moment(
                          selectedDate
                        ).format('DD MMM YYYY')}`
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
                      // Use transxOrderDetails id when available, otherwise use prop poId
                      const orderIdForApi =
                        hasTransxOrderDetailsArray && transxOrderDetails?.id
                          ? transxOrderDetails.id
                          : poId;

                      if (!orderIdForApi) {
                        toast.error('Order ID is required');
                        return;
                      }

                      setIsProcessing(true);
                      try {
                        const { data } = await updateOrderStatus({
                          variables: {
                            poId: orderIdForApi,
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
                    disabled={isProcessing || !displayPoId}
                  >
                    {isProcessing ? 'Loading...' : 'Ready For Pick-up'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Show assign box message when Add Items button is visible */}
          {hasTransxOrderDetails && onAddItems && !isAllItemsAdded &&
            ((hasTransxOrderDetailsArray && isTransxOrderProcessing) ||
              (!hasTransxOrderDetailsArray && isReadyForPickupSeller)) && (
            <div className={styles.paymentVerifiedSection}>
              <p className={styles.paymentVerifiedMessage}>
                Please assign the box to transport
              </p>
            </div>
          )}
          {/* Carrier Information Section - Only show when transxOrderDetails has data */}
          {hasTransxOrderDetails &&
            (statusToUse !== 'DELIVERED' || isReviewAlreadySubmitted) && (
              <>
                <div className={styles.carrierSection}>
                  <div className={styles.carrierInfo}>
                    <div className={styles.carrierLogo}>
                      {transxOrderDetails?.transxImage ? (
                        <img
                          src={transxOrderDetails?.transxImage || ''}
                          alt="Product"
                          width={48}
                          height={48}
                          className={styles.productImage}
                          style={{
                            objectFit: 'cover',
                            borderRadius: '8px',
                          }}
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
                    {onAddItems &&
                      !isAllItemsAdded &&
                      ((hasTransxOrderDetailsArray &&
                        isTransxOrderProcessing) ||
                        (!hasTransxOrderDetailsArray &&
                          isReadyForPickupSeller)) && (
                        <button
                          className={styles.actionButton}
                          onClick={() => onAddItems(transxPo?.rfqId)}
                        >
                          Add Items
                        </button>
                      )}

                    {hasTransxOrderDetailsArray &&
                      isUnderProcessing &&
                      !isAllItemsAdded && (
                        <div
                          style={{
                            position: 'relative',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            backgroundColor: '#f3f4f6',
                            borderRadius: '6px',
                            fontSize: '14px',
                            color: '#6b7280',
                            fontWeight: 500,
                          }}
                        >
                          <span>Under Processing</span>
                          <div
                            ref={infoIconRef}
                            style={{
                              position: 'relative',
                              display: 'inline-flex',
                            }}
                            onMouseEnter={(e) => {
                              if (infoIconRef.current) {
                                const rect =
                                  infoIconRef.current.getBoundingClientRect();
                                setTooltipPosition({
                                  top: rect.top - 10,
                                  left: rect.left + rect.width / 2,
                                });
                                setShowPendingActionTooltip(true);
                              }
                            }}
                            onMouseLeave={() =>
                              setShowPendingActionTooltip(false)
                            }
                          >
                            <Info
                              size={16}
                              style={{
                                cursor: 'help',
                                flexShrink: 0,
                                color: '#9ca3af',
                              }}
                            />
                          </div>
                          {showPendingActionTooltip && (
                            <div
                              ref={tooltipRef}
                              style={{
                                position: 'fixed',
                                top: `${tooltipPosition.top}px`,
                                left: `${tooltipPosition.left}px`,
                                transform: 'translate(-50%, -100%)',
                                marginBottom: '8px',
                                padding: '10px 14px',
                                backgroundColor: '#1f2937',
                                color: 'white',
                                borderRadius: '6px',
                                fontSize: '12px',
                                zIndex: 999999,
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                                width: '200px',
                                lineHeight: '1.4',
                                pointerEvents: 'none',
                              }}
                            >
                              Waiting for buyer to initiate processing. Order
                              will become active once buyer starts processing.
                              <div
                                style={{
                                  position: 'absolute',
                                  top: '100%',
                                  left: '50%',
                                  transform: 'translateX(-50%)',
                                  border: '6px solid transparent',
                                  borderTopColor: '#1f2937',
                                }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    {isReadyForPickup && isAllItemsAdded && onShippingLabel && (
                      <button
                        className={styles.actionButton}
                        onClick={onShippingLabel}
                      >
                        Shipping Label
                      </button>
                    )}
                  {/* Show Generate QR button - for both single and multiple orders */}
                  {isReadyForPickup &&
                    isAllItemsAdded &&
                    onGenerateQR && (
                      <div className={styles.qrWrapper}>
                        <p className={styles.qrHintTag}>
                          Please generate the QR to show for pickup or swipe card
                        </p>
                        <button
                          className={styles.generateQRButton}
                          onClick={onGenerateQR}
                        >
                          Generate QR
                        </button>
                      </div>
                    )}
                    {(statusToUse === 'IN_TRANSIT' ||
                      statusToUse === 'IN_TRANSIT_PPD') && (
                      <button
                        className={styles.actionButton}
                        onClick={() => {
                          window.location.href = `/app/active-order/track-order?id=${orderId}`;
                        }}
                      >
                        Track Order
                      </button>
                    )}

                    {statusToUse === 'DELIVERED' &&
                      isReviewAlreadySubmitted && (
                        <button
                          className={styles.feedbackSubmittedButton}
                          disabled
                        >
                          Feedback Submitted
                        </button>
                      )}
                  </div>
                </div>

                {/* Shipment Details Section - Only show when transxOrderDetails has data */}
                <div className={styles.shipmentDetails}>
                  <div className={styles.detailsColumn}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>PO ID</span>
                      <span className={styles.detailValue}>{displayPoId}</span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        Expected Pickup Date
                      </span>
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
                      <span className={styles.detailLabel}>
                        Assigned Driver
                      </span>
                      <span className={styles.detailValue}>
                        {transxOrderDetails?.assignedDriver || 'Not Assigned'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Contact Number</span>
                      <span className={styles.detailValue}>
                        {transxOrderDetails?.assignedDriverContactNumber ||
                          'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Vehicle</span>
                      <span className={styles.detailValue}>
                        {transxOrderDetails?.assignedVehicleNo || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {orderDetailsData?.isInternational && (
                  <div className={styles.internationalBadge}>
                    <Globe size={13} />
                    <span>
                      International Shipment &mdash;{' '}
                      {orderDetailsData?.pickupAddress?.country || 'N/A'} &rarr;{' '}
                      {orderDetailsData?.deliveryAddress?.[0]?.country || 'N/A'}
                    </span>
                  </div>
                )}
              </>
            )}
          {statusToUse === 'DELIVERED' && isPrimaryTransxReviewCard && (
            <>
              <SellerRatingSection
                buyerCompanyName={
                  orderDetailsData?.buyer?.fullName ||
                  orderDetailsData?.buyerData?.businessName ||
                  orderDetailsData?.buyer?.businessName ||
                  orderDetailsData?.deliveryAddress?.companyName ||
                  'Buyer Company Pvt. LTD'
                }
                buyerCompanyAddress={formatAddress(
                  Array.isArray(orderDetailsData?.deliveryAddress)
                    ? orderDetailsData?.deliveryAddress?.[0]
                    : orderDetailsData?.deliveryAddress ||
                        orderDetailsData?.pickupAddress
                )}
                buyerCompanyImage={
                  orderDetailsData?.buyerData?.image ||
                  orderDetailsData?.buyer?.image ||
                  productImage
                }
                deliveryCompanyName={deliveryCompanyName}
                deliveryCompanyAddress={deliveryCompanyAddress}
                deliveryCompanyImage={
                  transxOrderDetails?.transxImage || productImage
                }
                orderDetailsData={orderDetailsData}
                transxOrderDetails={transxOrderDetails}
                orderId={transxOrderDetails?.id || orderId}
                connectedOrdersData={connectedOrdersData}
                refetchConnectedOrders={refetchConnectedOrders}
                onSuccess={() => {
                  setIsReviewSubmittedLocal(true);
                  refetchOrder?.();
                  refetchConnectedOrders?.();
                  refetchOrderStatus();
                }}
                onViewProfile={() => {
                  const buyerId =
                    orderDetailsData?.buyer?.id || orderDetailsData?.buyerId;
                  if (buyerId && typeof window !== 'undefined') {
                    window.location.href = `/app/buyer-profile/${buyerId}`;
                  }
                }}
                packageDetails={packageDetails}
              />
            </>
          )}
          {/* View Items Link - only show from READY_FOR_PICKUP_SELLER onwards */}
          {packageDetails?.length > 0 &&
            [
              'READY_FOR_PICKUP_SELLER',
              'READY_FOR_PICKUP_BUYER',
              'READY_FOR_PICKUP_PPD',
              'IN_TRANSIT',
              'IN_TRANSIT_PPD',
            ].includes(statusToUse) &&
            (!hasMultipleTransxOrders ||
              statusToUse !== 'DELIVERED' ||
              isPrimaryTransxReviewCard) && (
              <div className={styles.viewItemsSection}>
                {/* Items Table */}
                {showItems && (
                  <div className={styles.itemsTableContainer}>
                    <table className={styles.itemsTable}>
                      <thead>
                        <tr>
                          <th>Box</th>
                          <th>Tracker Info</th>
                          <th>Temperate Date</th>
                          <th>Last Update</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {packageDetails && packageDetails.length > 0 ? (
                          packageDetails
                            .map((pkg, index) => {
                              // Find all matching trackers for this package
                              // Ensure trackerList is an array before filtering
                              const validTrackerList = Array.isArray(
                                trackerList
                              )
                                ? trackerList
                                : [];
                              const matchingTrackers = validTrackerList.filter(
                                (tracker) =>
                                  tracker?.packageName === pkg?.packageName
                              );

                              const formatLastUpdate = (
                                dateString?: string
                              ) => {
                                if (!dateString) return '--';
                                try {
                                  return moment(dateString).format(
                                    'h:mm:ss A D MMM YYYY'
                                  );
                                } catch {
                                  return '--';
                                }
                              };

                              // If no trackers found, show one row with package info
                              if (matchingTrackers.length === 0) {
                                return [
                                  <tr
                                    key={`${pkg.packageName}-${index}-no-tracker`}
                                  >
                                    <td className={styles.boxCell}>
                                      {pkg.packageName || '--'}
                                    </td>
                                    <td className={styles.trackerCell}>
                                      {pkg.transxId || '--'}
                                    </td>
                                    <td className={styles.tempDateCell}>--</td>
                                    <td className={styles.lastUpdateCell}>
                                      --
                                    </td>
                                    <td className={styles.statusActionsCell}>
                                      --
                                    </td>
                                  </tr>,
                                ];
                              }

                              // Render one row per tracker for this package
                              return matchingTrackers.map(
                                (trackerInfo, trackerIndex) => {
                                  const hasTemperature =
                                    trackerInfo?.temperature !== undefined &&
                                    trackerInfo?.temperature !== null;
                                  const hasHumidity =
                                    trackerInfo?.humidity !== undefined &&
                                    trackerInfo?.humidity !== null;
                                  const hasLastUpdate =
                                    trackerInfo?.lastUpdatedAt;

                                  return (
                                    <tr
                                      key={`${pkg?.packageName || 'pkg'}-${
                                        trackerInfo?.trackerId ||
                                        trackerInfo?.name ||
                                        trackerIndex
                                      }-${index}-${trackerIndex}`}
                                    >
                                      <td className={styles.boxCell}>
                                        {pkg.packageName || '--'}
                                      </td>
                                      <td className={styles.trackerCell}>
                                        {trackerInfo?.trackerId ||
                                          pkg.transxId ||
                                          '--'}
                                      </td>
                                      <td className={styles.tempDateCell}>
                                        {hasTemperature || hasHumidity ? (
                                          <div
                                            className={styles.tempHumidityCell}
                                          >
                                            {hasTemperature && (
                                              <span
                                                className={
                                                  styles.tempHumidityItem
                                                }
                                              >
                                                <Thermometer
                                                  size={16}
                                                  className={styles.inlineIcon}
                                                />
                                                {typeof trackerInfo.temperature ===
                                                'string'
                                                  ? trackerInfo.temperature
                                                  : `${trackerInfo.temperature} °C`}
                                              </span>
                                            )}
                                            {hasHumidity && trackerInfo && (
                                              <span
                                                className={
                                                  styles.tempHumidityItem
                                                }
                                              >
                                                <Droplets
                                                  size={16}
                                                  className={styles.inlineIcon}
                                                />
                                                {(() => {
                                                  const h =
                                                    trackerInfo.humidity;
                                                  const num =
                                                    typeof h === 'number'
                                                      ? h
                                                      : parseFloat(
                                                          String(h ?? '')
                                                        );
                                                  return !isNaN(num)
                                                    ? `${num.toFixed(2)}%`
                                                    : '--';
                                                })()}
                                              </span>
                                            )}
                                          </div>
                                        ) : (
                                          '--'
                                        )}
                                      </td>
                                      <td className={styles.lastUpdateCell}>
                                        {hasLastUpdate
                                          ? formatLastUpdate(
                                              trackerInfo.lastUpdatedAt
                                            )
                                          : '--'}
                                      </td>
                                      <td className={styles.statusActionsCell}>
                                        {trackerInfo?.trackerId ? (
                                          <div
                                            className={
                                              styles.statusActionsWrapper
                                            }
                                          >
                                            <button
                                              className={styles.activeBadge}
                                            >
                                              Active
                                            </button>
                                            <button
                                              className={styles.moreButtonSmall}
                                            >
                                              <MoreVertical size={16} />
                                            </button>
                                          </div>
                                        ) : (
                                          '--'
                                        )}
                                      </td>
                                    </tr>
                                  );
                                }
                              );
                            })
                            .flat()
                        ) : (
                          <tr>
                            <td
                              colSpan={5}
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

                {
                  <button
                    className={styles.viewItemsLink}
                    onClick={() => setShowItems(!showItems)}
                  >
                    {showItems ? 'Close Items' : 'View Items'}
                  </button>
                }
              </div>
            )}
        </>
      )}
    </div>
  );
}
