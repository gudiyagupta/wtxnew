'use client';

import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CURRENT_ORDER_STATUS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { UPDATE_ORDER_STATUS } from 'apps/buyer/graphql/queries/order';
import toast from 'react-hot-toast';
import styles from './new-rfq.module.css';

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
  // Callbacks for action buttons
  onPostSecondaryMarket?: () => void;
  onStartProcessing?: () => void;
  onStatusUpdate?: () => void; // Callback after status update
}

// Map API status values to display steps
const mapApiStatusToStep = (apiStatus: string): string => {
  if (!apiStatus) return 'Accepted';
  
  const statusUpper = apiStatus.toUpperCase();
  
  // Map API statuses to tracker steps
  const statusMap: Record<string, string> = {
    'ACCEPTED': 'Accepted',
    'COMMISSIONING_STAGE': 'Accepted',
    'PAYMENT_INITIATED': 'Payment Initiated',
    'PAYMENT_VERIFIED': 'Payment Verified',
    'ON_HOLD': 'On Hold',
    'PROCESSING': 'Processing',
    'PROCESS': 'Processing',
    'READY_FOR_PICKUP': 'Ready To Pick-up',
    'READY_FOR_PICKUP_SELLER': 'Ready To Pick-up',
    'READY_FOR_PICKUP_BUYER': 'Ready To Pick-up',
    'READY_FOR_PICKUP_PPD': 'Ready To Pick-up',
    'IN_TRANSIT': 'In Transit',
    'IN_TRANSIT_PPD': 'In Transit',
    'DELIVERED': 'Delivered',
    'OPEN': 'Accepted',
    'PAYMENT_FAILED': 'Payment Initiated',
  };
  
  return statusMap[statusUpper] || 'Accepted';
};

export default function RFQStatusTracker({ 
  currentStatus = 'Accepted',
  className = '',
  orderId,
  rfqId,
  rfqType,
  poId,
  onPostSecondaryMarket,
  onStartProcessing,
  onStatusUpdate,
}: RFQStatusTrackerProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  // API: Get Current Order Status
  const { data: orderStatusData, loading: orderStatusLoading, refetch: refetchOrderStatus } = useQuery(
    GET_CURRENT_ORDER_STATUS,
    {
      variables: {
        // orderId: orderId || null,
        rfqId: rfqId || null,
        rfqType: rfqType || null,
      },
      skip: !orderId && !rfqId,
      fetchPolicy: 'network-only',
    }
  );

  // API: Update Order Status
  const [updateOrderStatusAction] = useMutation(UPDATE_ORDER_STATUS);

  // Get status from API or use prop
  const apiStatus = orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;
  const statusToUse = apiStatus || currentStatus;
  
  // Determine if we have a valid status to highlight
  const hasValidStatus = !!statusToUse;
  
  // Map API status to display step (only if we have a valid status)
  const mappedStatus = hasValidStatus ? mapApiStatusToStep(statusToUse) : null;
  
  // Normalize status - map "Commissioning Stage" to "Accepted" for display
  const normalizedStatus = mappedStatus === 'Commissioning Stage' 
    ? 'Accepted' 
    : mappedStatus;

  // Calculate current step index
  const currentStepIndex = normalizedStatus 
    ? allSteps.findIndex(step => 
        step.toLowerCase() === normalizedStatus.toLowerCase()
      )
    : -1;
  
  // If status is null or not found, set activeStepIndex to -1 (no highlighting)
  const activeStepIndex = hasValidStatus && currentStepIndex >= 0 ? currentStepIndex : -1;
  
  const isStepCompleted = (index: number) => activeStepIndex >= 0 && index < activeStepIndex;
  const isStepActive = (index: number) => activeStepIndex >= 0 && index === activeStepIndex;

  // Calculate progress fill width
  const calculateProgressWidth = () => {
    // If no valid status, don't show any progress fill
    if (activeStepIndex < 0) return '0%';
    // Calculate based on step position - fill up to and including the active step marker
    // For the first step (index 0), show a small progress, for others fill proportionally
    if (activeStepIndex === 0) {
      // Show progress up to the first marker (approximately 12.5% of total width for 8 steps)
      return `${(1 / (allSteps.length - 1)) * 100}%`;
    }
    // Fill up to the active step position
    const progress = ((activeStepIndex + 0.5) / (allSteps.length - 1)) * 100;
    return `${Math.min(progress, 100)}%`;
  };

  return (
    <div className={`${styles.progressTracker} ${className}`}>
      <div className={styles.stageLabelsContainer}>
        <div className={styles.stageLabelWrapper} style={{ flex: COMMUNICATION_STAGE_COUNT }}>
          <div className={styles.stageLabel}>Communication Stage</div>
        </div>
        <div className={styles.stageLabelWrapper} style={{ flex: allSteps.length - COMMUNICATION_STAGE_COUNT }}>
          <div className={styles.stageLabel}>Delivery Stage</div>
        </div>
      </div>
      <div className={styles.stepperContainer}>
        <div className={styles.stepperLine}>
          <div 
            className={styles.stepperLineFill}
            style={{ 
              width: calculateProgressWidth()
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

      {/* Payment Verified Action Section */}
      {normalizedStatus === 'On Hold' && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            Payment Verified. You can now start processing this order.
          </p>
          <div className={styles.paymentVerifiedActions}>
            <button
              className={styles.postSecondaryButton}
              onClick={onPostSecondaryMarket}
              disabled={isProcessing}
            >
              Post on Secondary Market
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
                  const { data } = await updateOrderStatusAction({
                    variables: {
                      poId: poId,
                    },
                  });

                  if (!data?.updateOrderStatus?.success) {
                    toast.error(data?.updateOrderStatus?.message || 'Failed to update order status');
                  } else {
                    toast.success(data?.updateOrderStatus?.message || 'Order status updated to Processing');
                    // Refetch order status to update the tracker
                    await refetchOrderStatus();
                    // Call custom handler if provided
                    onStartProcessing?.();
                    onStatusUpdate?.();
                  }
                } catch (err: any) {
                  console.error('Error updating order status:', err);
                  toast.error(err?.message || 'Failed to update order status');
                } finally {
                  setIsProcessing(false);
                }
              }}
              disabled={isProcessing || !poId}
            >
              {isProcessing ? 'Processing...' : 'Start Processing'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
