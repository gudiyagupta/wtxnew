'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_TRANSX_ORDER_STATUS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { UPDATE_ONHOLD_STATUS } from 'apps/buyer/graphql/queries/order';
import toast from 'react-hot-toast';
import styles from './new-rfq.module.css';
import ShipmentTrackingCard from './shipment-tracking-card';
import { OrderStatusStepper } from '@wtx/shared/ui';

// All steps in order
const allSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  'On Hold',
  'Processing',
  'Ready To Pick-up',
  'In Transit',
  'Delivered',
];

// Communication Stage: first 4 steps (0-3)
// Delivery Stage: remaining steps (4-7)
const COMMUNICATION_STAGE_COUNT = 4;

interface RFQStatusTrackerProps {
  currentStatus?: string;
  className?: string;
  // New props for API integration
  orderId?: string;
  rfqId?: string;
  rfqType?: string;
  poId?: string; // PO ID for updating order status
  poType?: string; // PO Type (Seller, Ppd, Transx)
  // Callbacks for action buttons
  onPostSecondaryMarket?: () => void;
  onStartProcessing?: () => void;
  onStatusUpdate?: () => void; // Callback after status update
  // Payment button props
  isSelectedForPayment?: boolean;
  totalAmount?: number;
  currency?: string;
  onPayButtonClick?: () => void;
  showPayButton?: boolean;
  onGenerateQR?: () => void;
  onShippingLabel?: any;
  qrLoading?: boolean;
  refetchOrderDetails?: () => void;
  onPickupVerified?: (status: string) => void;
  onLiveStatusChange?: (status?: string | null) => void;
  bottomContent?: React.ReactNode;
  // Props for SellerOrderSummary
  orderData?: any;
  vendor?: any;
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
}

// Map API status values to display steps
const mapApiStatusToStep = (apiStatus: string): string => {
  if (!apiStatus) return 'Accepted';

  const statusUpper = apiStatus.toUpperCase();

  // Map API statuses to tracker steps
  const statusMap: Record<string, string> = {
    ACCEPTED: 'Accepted',
    COMMISSIONING_STAGE: 'Accepted',
    PAYMENT_INITIATED: 'Payment Initiated',
    PAYMENT_PROCESSING: 'Payment Verified', // Payment Processing maps to Payment Verified step
    PAYMENT_VERIFIED: 'Payment Verified',
    ON_HOLD: 'On Hold',
    PROCESSING: 'Processing',
    // PROCESS: 'Processing',
    READY_FOR_PICKUP: 'Ready To Pick-up',
    READY_FOR_PICKUP_SELLER: 'Ready To Pick-up',
    READY_FOR_PICKUP_BUYER: 'Ready To Pick-up',
    READY_FOR_PICKUP_PPD: 'Ready To Pick-up',
    IN_TRANSIT: 'In Transit',
    IN_TRANSIT_PPD: 'In Transit',
    IN_TRANSIT_BUYER: 'In Transit',
    DELIVERED: 'Delivered',

    PAYMENT_FAILED: 'Payment Initiated',
  };

  return statusMap[statusUpper] || 'Accepted';
};

export default function RFQStatusTrackerGox({
  orderData,
  orderId,
  onGenerateQR,
  qrLoading,
  onShippingLabel,
  refetchOrderDetails,
  onPickupVerified,
  onLiveStatusChange,
  bottomContent,
}: RFQStatusTrackerProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const lastPickupVerifiedStatusRef = useRef<string | null>(null);
  const shouldPollPickupStatus = [
    'READY_FOR_PICKUP',
    'READY_FOR_PICKUP_BUYER',
    'READY_FOR_PICKUP_SELLER',
    'READY_FOR_PICKUP_PPD',
  ].includes(String(orderData?.orderStatus || '').toUpperCase());

  // API: Get Current Order Status by Order ID (for order detail pages)
  const {
    data: orderStatusDataByOrderId,
    refetch: refetchOrderStatusByOrderId,
    startPolling: startOrderStatusPolling,
    stopPolling: stopOrderStatusPolling,
  } = useQuery(GET_TRANSX_ORDER_STATUS, {
    variables: {
      orderId: orderId || null,
    },
    skip: !orderId, // Only call when orderId is provided
    fetchPolicy: 'network-only',
    pollInterval: shouldPollPickupStatus ? 5000 : 0,
  });

  // Use the appropriate data based on which query was called
  const orderStatusData = orderStatusDataByOrderId;
  const refetchOrderStatus = refetchOrderStatusByOrderId;

  // CRB: the order advances PAYMENT_INITIATED → OPEN asynchronously via the escrow
  // webhook (handleLeg1Sent), with no socket push to this view. Poll while the order
  // is pre-delivery so the timeline updates live; stop once DELIVERED.
  useEffect(() => {
    if (!orderId) return;
    const polledStatus =
      orderStatusDataByOrderId?.getCurrentTransXOrderStatus?.data?.orderStatus;
    if (polledStatus === 'DELIVERED') {
      stopOrderStatusPolling?.();
    } else {
      startOrderStatusPolling?.(8000);
    }
  }, [
    orderId,
    orderStatusDataByOrderId,
    startOrderStatusPolling,
    stopOrderStatusPolling,
  ]);

  // API: Update OnHold Status
  const [updateOnholdStatusAction] = useMutation(UPDATE_ONHOLD_STATUS);

  // Get status and timeline from API or use prop
  const statusPayload = orderStatusData?.getCurrentTransXOrderStatus?.data;
  const apiStatus = statusPayload?.orderStatus;
  const isB2BFlow = Boolean(
    orderData?.isBuyerToBuyerDelivery ??
      orderData?.transxPo?.isBuyerToBuyerDelivery
  );
  const isB2PPDFlow = Boolean(
    orderData?.isBuyerToPPDDelivery ??
      orderData?.transxPo?.isBuyerToPPDDelivery
  );
  const isDirectDeliveryFlow = isB2BFlow || isB2PPDFlow;
  const timeline = {
    ...statusPayload?.timeline,
    TotalTransxUnits: statusPayload?.TotalTransxUnits,
    TransxDelivered: statusPayload?.TransxDelivered,
    TransxInTransit: statusPayload?.TransxInTransit,
    TransxReadyForPickUp: statusPayload?.TransxReadyForPickUp,
  };
  const statusToUse = apiStatus;

  // Determine if we have a valid status to highlight
  const hasValidStatus = !!statusToUse;

  // Shipment badge + trade docs (bottomContent) only make sense once the
  // order has actually entered the Delivery Stage (On Hold onward) — before
  // that, no pickup/delivery has been arranged yet.
  const preDeliveryStatuses = [
    'ACCEPTED',
    'COMMISSIONING_STAGE',
    'PAYMENT_INITIATED',
    'PAYMENT_PROCESSING',
    'PAYMENT_VERIFIED',
    'PAYMENT_FAILED',
  ];
  const isBeforeOnHold = preDeliveryStatuses.includes(
    String(statusToUse || '').toUpperCase()
  );

  useEffect(() => {
    const isPickupVerified =
      statusToUse === 'IN_TRANSIT' ||
      statusToUse === 'IN_TRANSIT_PPD' ||
      statusToUse === 'IN_TRANSIT_BUYER';

    if (!isPickupVerified) {
      lastPickupVerifiedStatusRef.current = null;
      return;
    }

    if (lastPickupVerifiedStatusRef.current === statusToUse) {
      return;
    }

    lastPickupVerifiedStatusRef.current = statusToUse;
    onPickupVerified?.(statusToUse);
  }, [onPickupVerified, statusToUse]);

  useEffect(() => {
    onLiveStatusChange?.(statusToUse);
  }, [onLiveStatusChange, statusToUse]);

  // Map API status to display step (only if we have a valid status)
  const mappedStatus = hasValidStatus ? mapApiStatusToStep(statusToUse) : null;

  // Normalize status - map "Commissioning Stage" to "Accepted" for display
  const normalizedStatus =
    mappedStatus === 'Commissioning Stage' ? 'Accepted' : mappedStatus;

  // Calculate current step index based on timeline or status
  let currentStepIndex = -1;

  if (timeline) {
    // Determine active step from timeline
    if (timeline.DELIVERED === true) currentStepIndex = 7;
    else if (timeline.IN_TRANSIT === true) currentStepIndex = 6;
    else if (timeline.READY_FOR_PICKUP === true) currentStepIndex = 5;
    else if (timeline.PROCESSING === true) currentStepIndex = 4;
    else if (timeline.ON_HOLD === true) currentStepIndex = 3;
    else if (timeline.PAYMENT_PROCESSING === true)
      currentStepIndex = 2; // Payment Verified
    else if (timeline.PAYMENT_INITIATED === true) currentStepIndex = 1;
    else if (timeline.ACCEPTED === true) currentStepIndex = 0;
  } else {
    // Fallback to status-based calculation
    currentStepIndex = normalizedStatus
      ? allSteps.findIndex(
          (step) => step.toLowerCase() === normalizedStatus.toLowerCase()
        )
      : -1;
  }

  // If status is null or not found, set activeStepIndex to -1 (no highlighting)
  const activeStepIndex =
    hasValidStatus && currentStepIndex >= 0 ? currentStepIndex : -1;

  // Use timeline data if available to determine completed steps
  const isStepCompleted = (index: number) => {
    if (timeline) {
      // Check completed steps based on timeline
      switch (index) {
        case 0: // Accepted
          return timeline.ACCEPTED === true;
        case 1: // Payment Initiated
          return timeline.PAYMENT_INITIATED === true;
        case 2: // Payment Verified
          return (
            timeline.PAYMENT_PROCESSING === true || timeline.ON_HOLD === true
          );
        case 3: // On Hold
          return timeline.ON_HOLD === true;
        case 4: // Processing
          return timeline.PROCESSING === true;
        case 5: // Ready To Pick-up
          return timeline.READY_FOR_PICKUP === true;
        case 6: // In Transit
          return timeline.IN_TRANSIT === true;
        case 7: // Delivered
          return timeline.DELIVERED === true;
        default:
          return false;
      }
    }
    // Fallback to index-based completion
    return activeStepIndex >= 0 && index < activeStepIndex;
  };

  const isStepActive = (index: number) =>
    activeStepIndex >= 0 && index === activeStepIndex;

  // Determine if On Hold actions should be shown

  // Calculate progress fill width based on timeline or status
  const calculateProgressWidth = () => {
    if (timeline) {
      // Find the highest completed step index
      let highestCompletedIndex = -1;

      if (timeline.ACCEPTED === true) highestCompletedIndex = 0;
      if (timeline.PAYMENT_INITIATED === true) highestCompletedIndex = 1;
      if (timeline.PAYMENT_PROCESSING === true) highestCompletedIndex = 2; // Payment Verified
      if (timeline.ON_HOLD === true) highestCompletedIndex = 3; // On Hold
      if (timeline.PROCESSING === true) highestCompletedIndex = 4;
      if (timeline.READY_FOR_PICKUP === true) highestCompletedIndex = 5;
      if (timeline.IN_TRANSIT === true) highestCompletedIndex = 6;
      if (timeline.DELIVERED === true) highestCompletedIndex = 7;

      if (highestCompletedIndex < 0) return '0%';
      if (highestCompletedIndex === 0) {
        return `${(1 / (allSteps.length - 1)) * 100}%`;
      }
      const progress =
        ((highestCompletedIndex + 0.5) / (allSteps.length - 1)) * 100;
      return `${Math.min(progress, 100)}%`;
    }

    // Fallback to status-based calculation
    if (activeStepIndex < 0) return '0%';
    if (activeStepIndex === 0) {
      return `${(1 / (allSteps.length - 1)) * 100}%`;
    }
    const progress = ((activeStepIndex + 0.5) / (allSteps.length - 1)) * 100;
    return `${Math.min(progress, 100)}%`;
  };

  return (
    <div className={`${styles.progressTracker} `}>
      <OrderStatusStepper currentStatus={statusToUse} timeline={timeline} />
      {/* Payment Verified Action Section - Show when On Hold based on timeline or status */}
      {(statusToUse === 'PAYMENT_INITIATED' ||
        statusToUse === 'ON_HOLD' ||
        (statusToUse === 'PROCESSING' && isDirectDeliveryFlow)) && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            {statusToUse === 'PAYMENT_INITIATED'
              ? 'Payment is in Verification process please wait it might take 1-2 days'
              : statusToUse === 'ON_HOLD'
              ? 'Payment Verified. You can now start processing this order.'
              : statusToUse === 'PROCESSING'
              ? `Allocate your boxes with this transport ${orderData?.transportedBy}`
              : ''}
          </p>
          <div className={styles.paymentVerifiedActions}>
            {statusToUse === 'PAYMENT_INITIATED' ? (
              'Pending'
            ) : statusToUse === 'ON_HOLD' ? (
              <button
                className={styles.startProcessingButton}
                onClick={async () => {
                  if (!orderId) {
                    toast.error('Order ID is required');
                    return;
                  }

                  setIsProcessing(true);
                  try {
                    const { data } = await updateOnholdStatusAction({
                      variables: {
                        input: {
                          id: orderId,
                          orderStatus: 'PROCESSING',
                        },
                      },
                    });

                    if (!data?.updateOrder?.success) {
                      toast.error(
                        data?.updateOrder?.message ||
                          'Failed to update order status'
                      );
                    } else {
                      // toast.success(
                      //   data?.updateOrder?.message ||
                      //     'Order status updated to Processing'
                      // );
                      // Refetch order status to update the tracker
                      await refetchOrderStatus();
                      // Refetch parent order details so header/PO assignment UI updates without page reload
                      await refetchOrderDetails?.();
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
                disabled={isProcessing || !orderId}
              >
                {isProcessing ? 'Processing...' : 'Start Processing'}
              </button>
            ) : (
              ''
            )}
          </div>
        </div>
      )}
        {isDirectDeliveryFlow && (statusToUse === 'READY_FOR_PICKUP_BUYER' || statusToUse === 'READY_FOR_PICKUP') && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            Your order is ready for pickup.
          </p>
          <div className={styles.paymentVerifiedActions}>
            <button
              className={styles.secondaryButton}
              onClick={onShippingLabel}
            >
              Shipping Label
            </button>
          </div>
        </div>
      )}
      {(statusToUse === 'READY_FOR_PICKUP' || statusToUse === 'IN_TRANSIT') && (
        <ShipmentTrackingCard
          orderData={orderData}
          onGenerateQR={onGenerateQR}
          qrLoading={qrLoading}
          refetchOrderDetails={refetchOrderDetails}
          bottomContent={bottomContent}
        />
      )}
      {!(statusToUse === 'READY_FOR_PICKUP' || statusToUse === 'IN_TRANSIT') && !isBeforeOnHold && bottomContent && (
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px', marginTop: '16px' }}>
          {bottomContent}
        </div>
      )}
    </div>
  );
}
