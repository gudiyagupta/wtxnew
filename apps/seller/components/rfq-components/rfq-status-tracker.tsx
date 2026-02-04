'use client';

import React, { useState, useEffect, forwardRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CURRENT_ORDER_STATUS,GET_CURRENT_ORDER_STATUS_BY_ORDER_ID, CONFIRM_PICKUP_DATE } from 'apps/seller/graphql/queries/new-rfq';
import toast from 'react-hot-toast';
import styles from './new-rfq.module.css';
import { UPDATE_ORDER_STATUS } from 'apps/seller/graphql/queries/order';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import { DATEPICKER_ICON } from 'apps/seller/assets';

// Custom date input with icon on the left
const CustomDateInput = forwardRef<HTMLInputElement, any>(({ value, onClick, placeholder }, ref) => (
  <div className={styles.customDateInputWrapper} onClick={onClick}>
    <img
      src={typeof DATEPICKER_ICON === 'string' ? DATEPICKER_ICON : DATEPICKER_ICON?.src}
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
));
CustomDateInput.displayName = 'CustomDateInput';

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
  // Payment button props
  isSelectedForPayment?: boolean;
  totalAmount?: number;
  currency?: string;
  onPayButtonClick?: () => void;
  showPayButton?: boolean;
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
    'PAYMENT_PROCESSING': 'Payment Verified', // Payment Processing maps to Payment Verified step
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
  isSelectedForPayment = false,
  totalAmount,
  currency = '$',
  onPayButtonClick,
  showPayButton = true,
}: RFQStatusTrackerProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [updateOrderStatus] = useMutation(UPDATE_ORDER_STATUS);
  const [confirmPickupDate] = useMutation(CONFIRM_PICKUP_DATE);
  
  // Date picker state
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDateConfirmed, setIsDateConfirmed] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(true);
  const [isConfirmingDate, setIsConfirmingDate] = useState(false);
  // API: Get Current Order Status by Order ID (for order detail pages)
  const { data: orderStatusDataByOrderId, loading: orderStatusLoadingByOrderId, refetch: refetchOrderStatusByOrderId } = useQuery(
    GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
    {
      variables: {
        orderId: orderId || null,
      },
      skip: !orderId, // Only call when orderId is provided
      fetchPolicy: 'network-only',
    }
  );

  // API: Get Current Order Status by RFQ ID (for RFQ pages)
  const { data: orderStatusDataByRfqId, loading: orderStatusLoadingByRfqId, refetch: refetchOrderStatusByRfqId } = useQuery(
    GET_CURRENT_ORDER_STATUS,
    {
      variables: {
        rfqId: rfqId || null,
        rfqType: rfqType || null,
      },
      skip: !rfqId || !!orderId, // Skip if orderId is provided or rfqId is not provided
      fetchPolicy: 'network-only',
    }
  );

  // Use the appropriate data based on which query was called
  const orderStatusData = orderId ? orderStatusDataByOrderId : orderStatusDataByRfqId;
  const orderStatusLoading = orderId ? orderStatusLoadingByOrderId : orderStatusLoadingByRfqId;
  const refetchOrderStatus = orderId ? refetchOrderStatusByOrderId : refetchOrderStatusByRfqId;


  // Get status and timeline from API or use prop
  const apiStatus = orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;
  const timeline = orderStatusData?.getCurrentOrderStatus?.data?.timeline;
  const statusToUse = apiStatus || currentStatus;
  
  // Check if order has pickup date (from order details if available)
  // This would need to be passed as a prop or fetched separately
  // For now, we'll check if date was previously confirmed
  useEffect(() => {
    // Reset date confirmation state when status changes to OPEN
    if (statusToUse === 'OPEN') {
      // If we have a pickup date from order data, set it
      // Otherwise, start fresh
      setIsDateConfirmed(false);
      setShowDatePicker(true);
    }
  }, [statusToUse]);

  
  // Determine if we have a valid status to highlight
  const hasValidStatus = !!statusToUse;
  
  // Map API status to display step (only if we have a valid status)
  const mappedStatus = hasValidStatus ? mapApiStatusToStep(statusToUse) : null;
  
  // Normalize status - map "Commissioning Stage" to "Accepted" for display
  const normalizedStatus = mappedStatus === 'Commissioning Stage' 
    ? 'Accepted' 
    : mappedStatus;

  const hasTimeline = !!timeline && Object.keys(timeline).length > 0;

  // Calculate current step index based on timeline or status
  let currentStepIndex = -1;
  
  if (hasTimeline) {
    // Determine active step from timeline
    if (timeline.DELIVERED === true) currentStepIndex = 7;
    else if (timeline.IN_TRANSIT === true) currentStepIndex = 6;
    else if (timeline.READY_FOR_PICKUP_SELLER === true) currentStepIndex = 5;
    else if (timeline.PROCESSING === true) currentStepIndex = 4;
    else if (timeline.ON_HOLD === true) currentStepIndex = 3;
    else if (timeline.PAYMENT_PROCESSING === true) currentStepIndex = 2; // Payment Verified
    else if (timeline.PAYMENT_INITIATED === true) currentStepIndex = 1;
    else if (timeline.ACCEPTED === true) currentStepIndex = 0;
  } else {
    // Fallback to status-based calculation
    currentStepIndex = normalizedStatus 
      ? allSteps.findIndex(step => 
          step.toLowerCase() === normalizedStatus.toLowerCase()
        )
      : -1;
  }
  
  // If status is null or not found, set activeStepIndex to -1 (no highlighting)
  const activeStepIndex = hasValidStatus && currentStepIndex >= 0 ? currentStepIndex : -1;
  
  // Use timeline data if available to determine completed steps
  const isStepCompleted = (index: number) => {
    if (hasTimeline) {
      // Check completed steps based on timeline
      switch (index) {
        case 0: // Accepted
          return timeline.ACCEPTED === true;
        case 1: // Payment Initiated
          return timeline.PAYMENT_INITIATED === true;
        case 2: // Payment Verified
          return timeline.PAYMENT_PROCESSING === true || timeline.ON_HOLD === true;
        case 3: // On Hold
          return timeline.ON_HOLD === true;
        case 4: // Processing
          return timeline.PROCESSING === true;
        case 5: // Ready To Pick-up
          return timeline.READY_FOR_PICKUP_SELLER === true;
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
  
  const isStepActive = (index: number) => activeStepIndex >= 0 && index === activeStepIndex;


  // Determine if On Hold actions should be shown


  // Calculate progress fill width based on timeline or status
  const calculateProgressWidth = () => {
    if (hasTimeline) {
      // Find the highest completed step index
      let highestCompletedIndex = -1;
      
      if (timeline.ACCEPTED === true) highestCompletedIndex = 0;
      if (timeline.PAYMENT_INITIATED === true) highestCompletedIndex = 1;
      if (timeline.PAYMENT_PROCESSING === true) highestCompletedIndex = 2; // Payment Verified
      if (timeline.ON_HOLD === true) highestCompletedIndex = 3; // On Hold
      if (timeline.PROCESSING === true) highestCompletedIndex = 4;
      if (timeline.READY_FOR_PICKUP_SELLER === true) highestCompletedIndex = 5;
      if (timeline.IN_TRANSIT === true) highestCompletedIndex = 6;
      if (timeline.DELIVERED === true) highestCompletedIndex = 7;
      
      if (highestCompletedIndex < 0) return '0%';
      if (highestCompletedIndex === 0) {
        return `${(1 / (allSteps.length - 1)) * 100}%`;
      }
      const progress = ((highestCompletedIndex + 0.5) / (allSteps.length - 1)) * 100;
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

   

      {/* Date Selection Section - Show when status is OPEN */}
      {orderStatusData?.getCurrentOrderStatus?.data?.orderStatus === 'PROCESSING' && (
        <div className={styles.paymentVerifiedSection}>
          {showDatePicker && !isDateConfirmed ? (
            <>
              <p className={styles.paymentVerifiedMessage}>
                Please specify the date when the product will be ready for pickup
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
                  if (!poId) {
                    toast.error('Order ID is required');
                    return;
                  }
                  
                  setIsConfirmingDate(true);
                  try {
                    const formattedDate = moment(selectedDate).format('YYYY-MM-DD');
                    const { data } = await confirmPickupDate({
                      variables: {
                        poId: poId,
                        pickupDate: formattedDate,
                      },
                    });

                    if (!data?.updatePickupDate?.success) {
                      toast.error(data?.updatePickupDate?.message || 'Failed to confirm pickup date');
                    } else {
                      toast.success(data?.updatePickupDate?.message || 'Pickup date confirmed successfully');
                      setIsDateConfirmed(true);
                      setShowDatePicker(false);
                      // Refetch order status to update the tracker
                      await refetchOrderStatus();
                      onStatusUpdate?.();
                    }
                  } catch (err: any) {
                    console.error('Error confirming pickup date:', err);
                    toast.error(err?.message || 'Failed to confirm pickup date');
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
                {selectedDate ? `Pickup date confirmed: ${moment(selectedDate).format('DD MMM YYYY')}` : 'Pickup date confirmed'}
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
                      toast.error(data?.updateOrderStatus?.message || 'Failed to update order status');
                    } else {
                      toast.success(data?.updateOrderStatus?.message || 'Order status updated to Ready for Pickup');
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
                {isProcessing ? 'Loading...' : 'Ready For Pick-up'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
