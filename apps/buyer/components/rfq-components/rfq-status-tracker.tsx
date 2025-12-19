'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CURRENT_ORDER_STATUS, GET_CURRENT_ORDER_STATUS_BY_ORDER_ID } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { UPDATE_ONHOLD_STATUS } from 'apps/buyer/graphql/queries/order';
import toast from 'react-hot-toast';
import MaterialProvisioningCard from './material-provisioning-card';
import styles from './new-rfq.module.css';
import SellerOrderSummary from './seller-order-summary';
import { OrderStatusStepper } from '@wtx/shared/ui';
import { ThirdPartySection } from './third-party-section';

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

// PPD RFQ steps with "Deliver to PPD"
const ppdSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  'On Hold',
  'Deliver to PPD',
  'Processing',
  'Ready To Pick-up',
  'In Transit',
  'Delivered',
];

// Communication Stage: first 4 steps (0-3)
// Delivery Stage: remaining steps (4-7)
const COMMUNICATION_STAGE_COUNT = 4;
const PPD_COMMUNICATION_STAGE_COUNT = 5; // Includes "Deliver to PPD"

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
  // PPD RFQ specific props
  sourcing?: string;
  ppdrData?: any; // PPD RFQ data
  refetchOrderDetails?: () => void;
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
  handleassign?: any;
  selectedRFQ?: any;
  isassigning?: any;
  searchTerm?:any;
  setSearchTerm?: any;
  readyItems?: any;
  rfqs?: any;
  handleAssign?:any;
  getVendorName?:any;
  getBoxCount?:any;
  rfqloading?:any;
  handleToggleSelect?:any;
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
  handleToggleSelect,
  currentStatus = 'Accepted',
  className = '',
  orderId,
  rfqId,
  rfqType,
  poId,
  poType,
  onPostSecondaryMarket,
  onStartProcessing,
  onStatusUpdate,
  isSelectedForPayment = false,
  totalAmount,
  currency = '$',
  onPayButtonClick,
  showPayButton = true,
  sourcing,
  ppdrData,
  orderData,
  vendor,
  quoteData,
  refetchOrderDetails,
  rfqData,
  handleassign,
  selectedRFQ,
  isassigning,
  searchTerm,
  setSearchTerm,
  readyItems,
  rfqs,
  handleAssign,
  getVendorName,
  getBoxCount,
  rfqloading,
}: RFQStatusTrackerProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<Record<number, any[]>>({}); // Track multiple selected orders for each material
  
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
  const isProcessingStatus = useMemo(() => {
    if (!orderData) return false;
    return (
      orderData.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
      orderData.orderStatus === 'READY_FOR_PICKUP_BUYER'
    );
  }, [orderData]);

  // Use the appropriate data based on which query was called
  const orderStatusData = orderId ? orderStatusDataByOrderId : orderStatusDataByRfqId;
  const orderStatusLoading = orderId ? orderStatusLoadingByOrderId : orderStatusLoadingByRfqId;
  const refetchOrderStatus = orderId ? refetchOrderStatusByOrderId : refetchOrderStatusByRfqId;

  // API: Update OnHold Status
  const [updateOnholdStatusAction] = useMutation(UPDATE_ONHOLD_STATUS);

  // Get status and timeline from API or use prop
  const apiStatus = orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;
  const timeline = orderStatusData?.getCurrentOrderStatus?.data?.timeline;
  const statusToUse = apiStatus || currentStatus;
  
  // Determine if this is PPD RFQ - check both sourcing and poType
  const isPpdrRFQ = poType === 'Ppd';
  const stepsToUse = isPpdrRFQ ? ppdSteps : allSteps;
  const communicationStageCount = isPpdrRFQ ? PPD_COMMUNICATION_STAGE_COUNT : COMMUNICATION_STAGE_COUNT;
  
  // Get PPD name for display
  const ppdName = isPpdrRFQ && ppdrData?.getPPDRFQDetails?.data?.quote?.ppdName
    ? ppdrData.getPPDRFQDetails.data.quote.ppdName
    : 'PPD';

  // Handle order selection for a material - add to array
  const handleOrderSelect = (materialIndex: number, order: any) => {
    setSelectedOrders(prev => {
      const existingOrders = prev[materialIndex] || [];
      // Check if order already exists
      const exists = existingOrders.some((o: any) => o.id === order.id);
      if (!exists) {
        return {
          ...prev,
          [materialIndex]: [...existingOrders, order],
        };
      }
      return prev;
    });
  };

  // Handle order removal (when Change is clicked)
  const handleOrderChange = (materialIndex: number, orderId: string) => {
    setSelectedOrders(prev => {
      const existingOrders = prev[materialIndex] || [];
      return {
        ...prev,
        [materialIndex]: existingOrders.filter((o: any) => o.id !== orderId),
      };
    });
  };
  
  // Determine if we have a valid status to highlight
  const hasValidStatus = !!statusToUse;
  
  // Map API status to display step (only if we have a valid status)
  const mappedStatus = hasValidStatus ? mapApiStatusToStep(statusToUse) : null;
  
  // Normalize status - map "Commissioning Stage" to "Accepted" for display
  const normalizedStatus = mappedStatus === 'Commissioning Stage' 
    ? 'Accepted' 
    : mappedStatus;

  // Calculate current step index based on timeline or status
  let currentStepIndex = -1;
  
  if (timeline) {
    // Determine active step from timeline
    if (timeline.DELIVERED === true) currentStepIndex = isPpdrRFQ ? 8 : 7;
    else if (timeline.IN_TRANSIT === true) currentStepIndex = isPpdrRFQ ? 7 : 6;
    else if (timeline.READY_FOR_PICKUP_SELLER === true || timeline.READY_FOR_PICKUP_PPD === true) currentStepIndex = isPpdrRFQ ? 6 : 5;
    else if (timeline.PROCESSING === true) currentStepIndex = isPpdrRFQ ? 5 : 4;
    else if (timeline.ON_HOLD === true) currentStepIndex = 3;
    else if (timeline.PAYMENT_PROCESSING === true) currentStepIndex = 2; // Payment Verified
    else if (timeline.PAYMENT_INITIATED === true) currentStepIndex = 1;
    else if (timeline.ACCEPTED === true) currentStepIndex = 0;
  } else {
    // Fallback to status-based calculation
    currentStepIndex = normalizedStatus 
      ? stepsToUse.findIndex(step => 
          step.toLowerCase() === normalizedStatus.toLowerCase()
        )
      : -1;
  }
  
  // If status is null or not found, set activeStepIndex to -1 (no highlighting)
  const activeStepIndex = hasValidStatus && currentStepIndex >= 0 ? currentStepIndex : -1;

  const isInTransit:boolean =
    timeline?.IN_TRANSIT === true ||
    timeline?.IN_TRANSIT_PPD === true ||
    normalizedStatus?.toLowerCase() === 'in transit';
    
  
  // Use timeline data if available to determine completed steps
  const isStepCompleted = (index: number) => {
    if (timeline) {
      // Check completed steps based on timeline
      if (isPpdrRFQ) {
        switch (index) {
          case 0: // Accepted
            return timeline.ACCEPTED === true;
          case 1: // Payment Initiated
            return timeline.PAYMENT_INITIATED === true;
          case 2: // Payment Verified
            return timeline.PAYMENT_PROCESSING === true || timeline.ON_HOLD === true;
          case 3: // On Hold
            return timeline.ON_HOLD === true;
          case 4: // Deliver to PPD
            return timeline.ON_HOLD === true || timeline.PROCESSING === true;
          case 5: // Processing
            return timeline.PROCESSING === true;
          case 6: // Ready To Pick-up
            return timeline.READY_FOR_PICKUP_SELLER === true || timeline.READY_FOR_PICKUP_PPD === true;
          case 7: // In Transit
            return timeline.IN_TRANSIT === true;
          case 8: // Delivered
            return timeline.DELIVERED === true;
          default:
            return false;
        }
      } else {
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
    }
    // Fallback to index-based completion
    return activeStepIndex >= 0 && index < activeStepIndex;
  };
  
  const isStepActive = (index: number) => activeStepIndex >= 0 && index === activeStepIndex;


  // Determine if On Hold actions should be shown


  // Calculate progress fill width based on timeline or status
  const calculateProgressWidth = () => {
    const totalSteps = stepsToUse.length;
    if (timeline) {
      // Find the highest completed step index
      let highestCompletedIndex = -1;
      
      if (timeline.ACCEPTED === true) highestCompletedIndex = 0;
      if (timeline.PAYMENT_INITIATED === true) highestCompletedIndex = 1;
      if (timeline.PAYMENT_PROCESSING === true) highestCompletedIndex = 2; // Payment Verified
      if (timeline.ON_HOLD === true) highestCompletedIndex = isPpdrRFQ ? 4 : 3; // On Hold or Deliver to PPD
      if (timeline.PROCESSING === true) highestCompletedIndex = isPpdrRFQ ? 5 : 4;
      if (timeline.READY_FOR_PICKUP_SELLER === true || timeline.READY_FOR_PICKUP_PPD === true) highestCompletedIndex = isPpdrRFQ ? 6 : 5;
      if (timeline.IN_TRANSIT === true) highestCompletedIndex = isPpdrRFQ ? 7 : 6;
      if (timeline.DELIVERED === true) highestCompletedIndex = isPpdrRFQ ? 8 : 7;
      
      if (highestCompletedIndex < 0) return '0%';
      if (highestCompletedIndex === 0) {
        return `${(1 / (totalSteps - 1)) * 100}%`;
      }
      const progress = ((highestCompletedIndex + 0.5) / (totalSteps - 1)) * 100;
      return `${Math.min(progress, 100)}%`;
    }
    
    // Fallback to status-based calculation
    if (activeStepIndex < 0) return '0%';
    if (activeStepIndex === 0) {
      return `${(1 / (totalSteps - 1)) * 100}%`;
    }
    const progress = ((activeStepIndex + 0.5) / (totalSteps - 1)) * 100;
    return `${Math.min(progress, 100)}%`;
  };
  

  return (
    <div className={`${styles.progressTracker} ${className}`}>
      {/* <div className={styles.stageLabelsContainer}>
        <div className={styles.stageLabelWrapper} style={{ flex: communicationStageCount }}>
          <div className={styles.stageLabel}>Communication Stage</div>
        </div>
        <div className={styles.stageLabelWrapper} style={{ flex: stepsToUse.length - communicationStageCount }}>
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
          {stepsToUse.map((step, index) => {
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
      </div> */}
      <OrderStatusStepper currentStatus={statusToUse} timeline={timeline} />

      {/* Pay Button Section - Show based on timeline and status */}
      {
       showPayButton && 
       totalAmount !== undefined && (
        <div className={styles.paymentActionSection}>
          <p className={styles.paymentActionMessage}>
            {statusToUse === 'PAYMENT_INITIATED' 
              ? 'Payment has been initiated. Please complete the payment to proceed.'
              : "Let's process your payment to move to the next step."}
          </p>
          <button
            className={styles.payButton}
            onClick={() => {
              onPayButtonClick?.();
            }}
          >
            Pay {currency} {totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </button>
        </div>
      )}

     {/* Transport Arrangement Section */}
     {isProcessingStatus && orderData?.remainingBoxes > 0 && (
    <ThirdPartySection
    readyItems={readyItems}
    rfqs={rfqs}
    getVendorName={getVendorName}
    getBoxCount={getBoxCount}
    rfqloading={rfqloading}
    handleToggleSelect={handleToggleSelect}
    handleAssign={handleassign || handleAssign}
    selectedRFQ={selectedRFQ}
    isassigning={isassigning}
    searchTerm={searchTerm}
    setSearchTerm={setSearchTerm}
    orderData={orderData}

    />
    )}

      {/* Payment Verified Action Section - Show when On Hold based on timeline or status */}
      {orderStatusData?.getCurrentOrderStatus?.data?.orderStatus === 'ON_HOLD' && (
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
                  const { data } = await updateOnholdStatusAction({
                    variables: {
                      input: {
                        id: poId,
                        orderStatus: 'OPEN',
                      },
                    },
                  });

                  if (!data?.updateOrder?.success) {
                    toast.error(data?.updateOrder?.message || 'Failed to update order status');
                  } else {
                    toast.success(data?.updateOrder?.message || 'Order status updated to Processing');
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

      {/* PPD RFQ Material Provisioning Sections */}
      {poType === 'Ppd' && (<div className={styles.ppdMaterialSections}>
        <div className={styles.materialHeader}>
          <h3 className={styles.materialHeaderTitle}>
            Material your need to provide to {ppdName || 'PPD'}
          </h3>
        </div>
        
        <MaterialProvisioningCard
          materialName="Material"
          materialIndex={0}
          ppdName={ppdName || 'PPD'}
          onOrderSelect={handleOrderSelect}
          onOrderChange={handleOrderChange}
          selectedOrders={selectedOrders[0] || []}
          ppdPoId={poId || orderId}
          productIdIndex={ppdrData?.getPPDRFQDetails?.data?.quote?.additionalRequiredProduct?.findIndex((m: any) => m.provider === 'Buyer' || m.provider === 'buyer')}
        />
      </div>)}
      {/* Seller Order Summary - Map transxOrderDetails array to show multiple cards */}
      {poType === 'Seller' && orderData?.transxOrderDetails && Array.isArray(orderData.transxOrderDetails) && orderData.transxOrderDetails.length > 0  && orderData?.remainingBoxes === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
          {orderData.transxOrderDetails.map((transxOrder: any, index: number) => {
            // Determine if this order is in transit
            const orderIsInTransit = 
              transxOrder.orderStatus === 'IN_TRANSIT' 
             
            // Filter packageDetails by transxId if available
            const transxId = transxOrder.transxId || transxOrder.id;
            const filteredPackageDetails = orderData?.packageDetails 

            return (
              <SellerOrderSummary
                key={transxOrder.id || transxOrder.transxId || index}
                orderData={transxOrder}
                vendor={transxOrder.transx || vendor}
                isInTransit={orderIsInTransit}
                isProcessing={isProcessing}
                quoteData={quoteData}
                rfqData={rfqData}
                refetchOrderDetails={refetchOrderDetails}
                poId={ transxOrder.id }
                packageDetails={filteredPackageDetails}
                onStartProcessing={async () => {
                  const currentPoId =  transxOrder.id ;
                  if (!currentPoId) {
                    toast.error('Order ID is required');
                    return;
                  }
                  
                  setIsProcessing(true);
                  try {
                    const { data } = await updateOnholdStatusAction({
                      variables: {
                        input: {
                          id: currentPoId,
                          orderStatus: 'PROCESSING',
                        },
                      },
                    });

                    if (!data?.updateOrder?.success) {
                      toast.error(data?.updateOrder?.message || 'Failed to update order status');
                    } else {
                      toast.success(data?.updateOrder?.message || 'Order status updated to Processing');
                      refetchOrderDetails?.();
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
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
