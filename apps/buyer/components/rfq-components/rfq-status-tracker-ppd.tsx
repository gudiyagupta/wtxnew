'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CURRENT_ORDER_STATUS_BY_ORDER_ID } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { UPDATE_ONHOLD_STATUS } from 'apps/buyer/graphql/queries/order';
import toast from 'react-hot-toast';
import MaterialProvisioningCard from './material-provisioning-card';
import styles from './new-rfq.module.css';
import SellerOrderSummary from './seller-order-summary';
import { PpdStepper } from '@wtx/shared/ui';
import { ThirdPartySection } from './third-party-section';
// PPD RFQ steps with "Deliver to PPD"
const ppdSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  'On Hold',
  'Process',
  'Deliver to PPD',
  'Processing',
  'Ready To Pick-up',
  'In Transit',
  'Delivered',
];

// Communication Stage: first 4 steps (0-3)
// Delivery Stage: remaining steps (4-7)
const COMMUNICATION_STAGE_COUNT = 4;
const PPD_COMMUNICATION_STAGE_COUNT = 6; // Includes "Process" and "Deliver to PPD"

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
  searchTerm?: any;
  setSearchTerm?: any;
  readyItems?: any;
  rfqs?: any;
  handleAssign?: any;
  getVendorName?: any;
  getBoxCount?: any;
  rfqloading?: any;
  handleToggleSelect?: any;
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
    PROCESS: 'Process',
    DELIVER_TO_PPD: 'Deliver to PPD',
    PROCESSING: 'Processing',
    READY_FOR_PICKUP: 'Ready To Pick-up',
    IN_TRANSIT: 'In Transit',
    IN_TRANSIT_PPD: 'In Transit',
    DELIVERED: 'Delivered',
  };

  return statusMap[statusUpper] || 'Accepted';
};

export default function RFQStatusTrackerPpd({
  handleToggleSelect,
  currentStatus = 'Accepted',
  className = '',
  orderId,
  poId,
  poType,
  onPostSecondaryMarket,
  onStartProcessing,
  onStatusUpdate,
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
  const [selectedOrders, setSelectedOrders] = useState<Record<number, any[]>>(
    {}
  ); // Track multiple selected orders for each material

  // API: Get Current Order Status by Order ID (for order detail pages)
  const {
    data: orderStatusDataByOrderId,
    loading: orderStatusLoadingByOrderId,
    refetch: refetchOrderStatusByOrderId,
  } = useQuery(GET_CURRENT_ORDER_STATUS_BY_ORDER_ID, {
    variables: {
      orderId: orderId || null,
    },
    skip: !orderId, // Only call when orderId is provided
    fetchPolicy: 'network-only',
  });

  const isProcessingStatus = useMemo(() => {
    if (!orderData) return false;
    return (
      orderData.orderStatus === 'READY_FOR_PICKUP_PPD' ||
      orderData.orderStatus === 'READY_FOR_PICKUP_PPD'
    );
  }, [orderData]);

  // Use the appropriate data based on which query was called
  const orderStatusData = orderStatusDataByOrderId;
  const refetchOrderStatus = refetchOrderStatusByOrderId;

  // API: Update OnHold Status
  const [updateOnholdStatusAction] = useMutation(UPDATE_ONHOLD_STATUS);

  // Get status and timeline from API or use prop
  const apiStatus = orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;
  const timeline = orderStatusData?.getCurrentOrderStatus?.data?.timeline;
  const statusToUse = apiStatus || currentStatus;

  // Determine if this is PPD RFQ - check both sourcing and poType
  const isPpdrRFQ = poType === 'Ppd';
  const stepsToUse = ppdSteps;

  // Get PPD name for display
  const ppdName =
    isPpdrRFQ && ppdrData?.getPPDRFQDetails?.data?.quote?.ppdName
      ? ppdrData.getPPDRFQDetails.data.quote.ppdName
      : 'PPD';

  // Handle order selection for a material - add to array
  const handleOrderSelect = (materialIndex: number, order: any) => {
    setSelectedOrders((prev) => {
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
    setSelectedOrders((prev) => {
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
  const normalizedStatus =
    mappedStatus === 'Commissioning Stage' ? 'Accepted' : mappedStatus;

  // Calculate current step index based on timeline or status
  let currentStepIndex = -1;

  if (timeline) {
    // Determine active step from timeline
    if (timeline.DELIVERED === true) currentStepIndex = isPpdrRFQ ? 8 : 7;
    else if (timeline.IN_TRANSIT === true) currentStepIndex = isPpdrRFQ ? 7 : 6;
    else if (
      timeline.READY_FOR_PICKUP_SELLER === true ||
      timeline.READY_FOR_PICKUP_PPD === true
    )
      currentStepIndex = isPpdrRFQ ? 6 : 5;
    else if (timeline.PROCESSING === true) currentStepIndex = isPpdrRFQ ? 6 : 4;
    else if (timeline.DELIVER_TO_PPD === true)
      currentStepIndex = isPpdrRFQ ? 5 : -1;
    else if (timeline.PROCESS === true) currentStepIndex = isPpdrRFQ ? 4 : -1;
    else if (timeline.ON_HOLD === true) currentStepIndex = 3;
    else if (timeline.PAYMENT_PROCESSING === true)
      currentStepIndex = 2; // Payment Verified
    else if (timeline.PAYMENT_INITIATED === true) currentStepIndex = 1;
    else if (timeline.ACCEPTED === true) currentStepIndex = 0;
  } else {
    // Fallback to status-based calculation
    currentStepIndex = normalizedStatus
      ? stepsToUse.findIndex(
          (step) => step.toLowerCase() === normalizedStatus.toLowerCase()
        )
      : -1;
  }

  return (
    <div className={`${styles.progressTracker} ${className}`}>
      <PpdStepper
        currentStatus={statusToUse}
        timeline={timeline}
        steps={ppdSteps}
        communicationStageCount={PPD_COMMUNICATION_STAGE_COUNT}
      />
      {(statusToUse === 'PAYMENT_INITIATED' || statusToUse === 'ON_HOLD') && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            {statusToUse === 'PAYMENT_INITIATED'
              ? 'Payment in in Verification process please wait it might take 1-2 days'
              : statusToUse === 'ON_HOLD'
              ? 'Payment Verified. You can now start processing this order.'
              : statusToUse === 'PROCESSING'
              ? `${orderData?.additionalRequiredProduct?.length} Material your need to provide to ATZ Prackaging Pvt.LTD}`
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
                          orderStatus: 'PROCESS',
                        },
                      },
                    });

                    if (!data?.updateOrder?.success) {
                      toast.error(
                        data?.updateOrder?.message ||
                          'Failed to update order status'
                      );
                    } else {
                      toast.success(
                        data?.updateOrder?.message ||
                          'Order status updated to Processing'
                      );
                      // Refetch order status to update the tracker
                      await refetchOrderStatus();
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
            ) : statusToUse === 'PROCESSING' ? (
              <button className={styles.secondaryButton}>Shipping Label</button>
            ) : (
              ''
            )}
          </div>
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

      {/* PPD RFQ Material Provisioning Sections */}
      {orderStatusData?.getCurrentOrderStatus?.data?.orderStatus ===
        'PROCESS' && (
        <div className={styles.ppdMaterialSections}>
          <MaterialProvisioningCard
            materialName="Material"
            materialIndex={0}
            ppdName={ppdName || 'PPD'}
            onOrderSelect={handleOrderSelect}
            onOrderChange={handleOrderChange}
            selectedOrders={selectedOrders[0] || []}
            ppdPoId={poId || orderId}
            productIdIndex={ppdrData?.getPPDRFQDetails?.data?.quote?.additionalRequiredProduct?.findIndex(
              (m: any) => m.provider === 'Buyer' || m.provider === 'buyer'
            )}
          />
        </div>
      )}
      {/* Seller Order Summary - Map transxOrderDetails array to show multiple cards */}
      {poType === 'Ppd' &&
        orderData?.transxOrderDetails &&
        Array.isArray(orderData.transxOrderDetails) &&
        orderData.transxOrderDetails.length > 0 &&
        orderData?.remainingBoxes === 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              marginTop: '24px',
            }}
          >
            {orderData.transxOrderDetails.map(
              (transxOrder: any, index: number) => {
                // Determine if this order is in transit
                const orderIsInTransit =
                  transxOrder.orderStatus === 'IN_TRANSIT';

                // Filter packageDetails by transxId if available
                const transxId = transxOrder.transxId || transxOrder.id;
                const filteredPackageDetails = orderData?.packageDetails;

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
                    poId={transxOrder.id}
                    packageDetails={filteredPackageDetails}
                    onStartProcessing={async () => {
                      const currentPoId = transxOrder.id;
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
                          toast.error(
                            data?.updateOrder?.message ||
                              'Failed to update order status'
                          );
                        } else {
                          toast.success(
                            data?.updateOrder?.message ||
                              'Order status updated to Processing'
                          );
                          refetchOrderDetails?.();
                          // Refetch order status to update the tracker
                          await refetchOrderStatus();
                          // Call custom handler if provided
                          onStartProcessing?.();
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
                  />
                );
              }
            )}
          </div>
        )}
    </div>
  );
}
