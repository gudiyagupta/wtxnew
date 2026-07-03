'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CURRENT_ORDER_STATUS, GET_CURRENT_ORDER_STATUS_BY_ORDER_ID } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { UPDATE_ONHOLD_STATUS } from 'apps/buyer/graphql/queries/order';
import toast from 'react-hot-toast';
import MaterialProvisioningCard from './material-provisioning-card';
import styles from './new-rfq.module.css';
import SellerOrderSummary from './seller-order-summary';
import sellerOrderSummaryStyles from './seller-order-summary.module.css';
import { OrderStatusStepper } from '@wtx/shared/ui';
import { ThirdPartySection } from './third-party-section';
import ThirdPartyLogisticsAccordion from './third-party-logistics-accordion';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import {
  areAllConnectedOrderReviewsSubmitted,
  getUniqueOrderRecords,
} from './connected-order-utils';
// import { useMutation } from '@apollo/client';
import { CONNECT_GOX_RFQ_ORDER, DISCONNECT_ORDER_FROM_RFQ } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';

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
  connectedOrdersData?: any;
  refetchConnectedOrders?: () => Promise<any>;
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
  isLivestockProduct?: boolean;
  renderTradeDocsForOrder?: (orderId: string, orderStatus: string, orderDetails?: any) => React.ReactNode;
  fedexTradeDocSections?: React.ReactNode[];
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
  connectedOrdersData,
  refetchConnectedOrders,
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
  isLivestockProduct = false,
  renderTradeDocsForOrder,
  fedexTradeDocSections,
}: RFQStatusTrackerProps) {
  const isLivestockOrder = useMemo(() => {
    // Use the prop if provided, otherwise detect from orderData
    if (isLivestockProduct !== undefined) {
      return isLivestockProduct;
    }

    const productType = String(
      orderData?.productType ||
        orderData?.productData?.attributes?.productType ||
        orderData?.livestockData?.productSummary?.productType ||
        orderData?.livestockData?.attributes?.productType ||
        orderData?.livestockData?.shipmentDetails?.shipmentType ||
        ''
    )
      .toLowerCase()
      .trim();

    return (
      productType === 'livestock' ||
      String(orderData?.item?.unit || '').toLowerCase().trim() === 'head'
    );
  }, [orderData]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<Record<number, any[]>>({}); // Track multiple selected orders for each material
  const [orderInChangeMode, setOrderInChangeMode] = useState<string | null>(null); // Track which transxOrder is in change mode
  const [changeModeSelectedRFQ, setChangeModeSelectedRFQ] = useState<string | null>(null); // Selected RFQ for change mode
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [rfqToDisconnect, setRfqToDisconnect] = useState<{ id?: string; title?: string } | null>(null);
  const [disconnectLoading, setDisconnectLoading] = useState(false);
  const transxOrdersToRender = useMemo(() => {
    const orderTransxOrders = Array.isArray(orderData?.transxOrderDetails)
      ? orderData.transxOrderDetails
      : [];

    if (orderTransxOrders.length > 0) {
      return getUniqueOrderRecords(orderTransxOrders);
    }

    if (poType !== 'Seller') {
      return [];
    }

    const connectedTransxOrders = Array.isArray(connectedOrdersData?.transxOrders)
      ? connectedOrdersData.transxOrders
      : [];

    return getUniqueOrderRecords(connectedTransxOrders);
  }, [connectedOrdersData?.transxOrders, orderData?.transxOrderDetails, poType]);
  const transxRfqDetails = useMemo(
    () => (Array.isArray(orderData?.transxRfqDetails) ? orderData.transxRfqDetails : []),
    [orderData?.transxRfqDetails]
  );
  const convertedTransxRfqIds = useMemo(
    () =>
      new Set(
        (Array.isArray(orderData?.transxOrderDetails) ? orderData.transxOrderDetails : [])
          .map((transxOrder: any) => transxOrder?.transxPo?.rfqId || transxOrder?.rfqId || transxOrder?.id)
          .filter(Boolean)
      ),
    [orderData?.transxOrderDetails]
  );
  const unconvertedTransxRfqDetails = useMemo(
    () =>
      transxRfqDetails.filter(
        (rfq: { id?: string }) => rfq?.id && !convertedTransxRfqIds.has(rfq.id)
      ),
    [convertedTransxRfqIds, transxRfqDetails]
  );
  const hasTrackedTransxRfqFlow = transxRfqDetails.length > 0;
  const sellerSummaryOrder = connectedOrdersData?.order || orderData;
  const allConnectedReviewsSubmitted = areAllConnectedOrderReviewsSubmitted(
    connectedOrdersData,
    sellerSummaryOrder || orderData
  );
  const shouldShowSellerSummaryCard =
    poType === 'Seller' &&
    orderData?.remainingBoxes === 0 &&
    !allConnectedReviewsSubmitted &&
    (hasTrackedTransxRfqFlow
      ? unconvertedTransxRfqDetails.length === 0
      : transxOrdersToRender.length === 0) &&
    !!sellerSummaryOrder;
  const shouldShowCompletedSellerSummaryCard =
    poType === 'Seller' &&
    orderData?.remainingBoxes === 0 &&
    transxOrdersToRender.length > 0 &&
    !!sellerSummaryOrder &&
    allConnectedReviewsSubmitted;
  const reviewSummaryHostOrder =
    transxOrdersToRender[0] ||
    (shouldShowSellerSummaryCard ? sellerSummaryOrder : null);
  const shouldHideExtraSummaryCards =
    reviewSummaryHostOrder?.orderStatus === 'DELIVERED' &&
    !allConnectedReviewsSubmitted;
  const hasFedexChildShipments =
    (Array.isArray(orderData?.fedexTranxOrder) && orderData.fedexTranxOrder.length > 0) ||
    (Array.isArray(orderData?.fedexChildOrderMeta) && orderData.fedexChildOrderMeta.length > 0);
  const hasActiveThirdPartyShipment =
    (Array.isArray(orderData?.deliveryData) && orderData.deliveryData.length > 0) ||
    hasFedexChildShipments;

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
  const shouldShowTransportArrangement =
    isProcessingStatus &&
    (Number(orderData?.remainingBoxes ?? 0) > 0 || isLivestockOrder);

  // Use the appropriate data based on which query was called
  const orderStatusData = orderId ? orderStatusDataByOrderId : orderStatusDataByRfqId;
  const orderStatusLoading = orderId ? orderStatusLoadingByOrderId : orderStatusLoadingByRfqId;
  const refetchOrderStatus = orderId ? refetchOrderStatusByOrderId : refetchOrderStatusByRfqId;

  // API: Update OnHold Status
  const [updateOnholdStatusAction] = useMutation(UPDATE_ONHOLD_STATUS);

  // Mutation for connecting RFQ to transx order
  const [connectOrderToRFQ] = useMutation(CONNECT_GOX_RFQ_ORDER);
  // Mutation for disconnecting order from RFQ (when Change is clicked)
  const [disconnectOrderFromRFQ] = useMutation(DISCONNECT_ORDER_FROM_RFQ);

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
  const statusToUse = apiStatus || currentStatus;

  // Determine if this is PPD RFQ - check both sourcing and poType
  const isPpdrRFQ = poType === 'Ppd';
  const stepsToUse = isPpdrRFQ ? ppdSteps : allSteps;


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





  return (
    <div className={`${styles.progressTracker} ${className}`}>

      <OrderStatusStepper currentStatus={statusToUse} timeline={timeline} />

      {/* Seller pickup date message - show below timeline when Processing */}
      {poType === 'Seller' && (statusToUse === 'PROCESSING' || statusToUse === 'PROCESS') && orderData?.pickupDate && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            Seller has set the Pickup date for{' '}
            {new Date(orderData.pickupDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
          </p>
        </div>
      )}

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

      {/* Transport selection UI - show only while boxes still need a carrier assigned */}
      {shouldShowTransportArrangement && (
        <ThirdPartySection
          readyItems={readyItems}
          rfqs={rfqs}
          getVendorName={getVendorName}
          getBoxCount={getBoxCount}
          pickupDate={orderData?.pickupDate}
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

      {/* FedEx connected shipment - always visible once FedEx is connected, regardless of remainingBoxes */}
      {(orderData?.logisticsBy === 'ThirdParty' || hasFedexChildShipments) && hasActiveThirdPartyShipment && (
        <ThirdPartyLogisticsAccordion orderData={orderData}
          currentStatus={orderStatusData?.getCurrentOrderStatus?.data?.orderStatus}
          tradeDocsSections={fedexTradeDocSections}
        />
      )}

      {/* Payment verification / verified section:
          - Seller flow: show pending message at PAYMENT_INITIATED
          - Existing behavior: show processing actions at ON_HOLD */}
      {(statusToUse === 'ON_HOLD' ||
        (poType === 'Seller' && statusToUse === 'PAYMENT_INITIATED')) && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            {statusToUse === 'PAYMENT_INITIATED'
              ? 'Payment is in Verification process please wait it might take 1-2 days'
              : 'Payment Verified. You can now start processing this order.'}
          </p>
          <div className={styles.paymentVerifiedActions}>
            {statusToUse === 'PAYMENT_INITIATED' ? (
              'Pending'
            ) : (
              <>
                {!isLivestockOrder  && !orderData?.isConnectedToPPDOrder && (
                  <button
                    className={styles.postSecondaryButton}
                    onClick={onPostSecondaryMarket}
                    disabled={isProcessing}
                  >
                    Post on Secondary Market
                  </button>
                )}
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
              </>
            )}
          </div>
        </div>
      )}


      {/* Unconverted RFQ IDs: transxRfqDetails rfqIds that are NOT yet in any transxOrderDetails[].transxPo.rfqId */}
      {(() => {
        const hasTransxOrdersWithPendingAction = transxOrdersToRender.some(
          (t: { pendingAction?: boolean }) => t?.pendingAction === true
        );
        const showTransxCards =
          (poType === 'Seller' &&
            ((transxOrdersToRender.length > 0 &&
              (orderData?.remainingBoxes === 0 || hasTransxOrdersWithPendingAction)) ||
              unconvertedTransxRfqDetails.length > 0)) ||
          shouldShowSellerSummaryCard;

        return showTransxCards ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
            {/* Pending Action cards for unconverted RFQs (rfqId not yet in transxPo) */}
            {unconvertedTransxRfqDetails.map((rfq: { id?: string; title?: string }, idx: number) => (
              <div key={rfq?.id || `rfq-${idx}`} className={sellerOrderSummaryStyles.pendingActionSection}>
                <div className={sellerOrderSummaryStyles.pendingActionHeader}>
                  <div className={sellerOrderSummaryStyles.pendingActionInfo}>
                    <div className={sellerOrderSummaryStyles.pendingActionOrderId}>
                      RFQ/PO{rfq?.id || ''}
                    </div>
                    <div className={sellerOrderSummaryStyles.pendingActionTitle}>
                      {rfq?.title || 'RFQ'}
                    </div>
                  </div>
                  <div className={sellerOrderSummaryStyles.pendingActionButtons}>
                    <button
                      type="button"
                      className={sellerOrderSummaryStyles.changeButton}
                      onClick={() => {
                        setRfqToDisconnect(rfq ?? null);
                        setShowDisconnectModal(true);
                      }}
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      className={sellerOrderSummaryStyles.pendingActionButton}
                      onClick={() => {
                        const typeParam = (rfqType || orderData?.rfqType)?.toLowerCase() === 'invited' ? 'Invited' : 'open';
                        window.location.href = `/app/new-rfq/ongoing-rfq/open?id=${rfq?.id}&sourcing=TransxRFQ&type=${typeParam}`;
                      }}
                    >
                      Pending Action
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {/* {shouldShowSellerSummaryCard && (
              <SellerOrderSummary
                orderData={sellerSummaryOrder}
                connectedOrdersData={connectedOrdersData}
                vendor={sellerSummaryOrder?.seller || vendor}
                isProcessing={isProcessing}
                quoteData={quoteData}
                rfqData={rfqData}
                refetchOrderDetails={refetchOrderDetails}
                refetchConnectedOrders={refetchConnectedOrders}
                poId={sellerSummaryOrder?.id || poId}
                packageDetails={orderData?.packageDetails}
                mainOrderData={sellerSummaryOrder}
                displayReviewStep="seller"
                summaryOnly
                showReviewSection={transxOrdersToRender.length === 0}
              />
            )}
            {/* Transx order cards */}
            {transxOrdersToRender.map((transxOrder: any, index: number) => {
              if (shouldHideExtraSummaryCards && index > 0) {
                return null;
              }

              // Determine if this order is in transit
              const orderIsInTransit =
                transxOrder.orderStatus === 'IN_TRANSIT'

              // Filter packageDetails by transxId if available
              const transxId = transxOrder.transxId || transxOrder.id;
              // Use the transxOrder's own packageDetails if available (each order has its own packages)
              const filteredPackageDetails = Array.isArray(transxOrder?.packageDetails) && transxOrder.packageDetails.length > 0
                ? transxOrder.packageDetails
                : Array.isArray(orderData?.packageDetails)
                  ? (() => {
                      const transxOrderIds = new Set(
                        [
                          transxOrder.id,
                          transxOrder.transxOrderId,
                          transxOrder.transxPo?.rfqId,
                          transxOrder.transxPo?.transXOrderId,
                          transxOrder.transxId,
                        ].filter(Boolean)
                      );
                      const filtered = orderData.packageDetails.filter((pkg: any) => {
                        const pkgLink = pkg.transxOrderId || pkg.transxId;
                        if (!pkgLink) return false;
                        return transxOrderIds.has(pkgLink);
                      });
                      return filtered.length > 0 ? filtered : orderData.packageDetails;
                    })()
                  : orderData?.packageDetails;

              const transxOrderId = transxOrder.id || transxOrder.transxId;
              const isInChangeMode = orderInChangeMode === transxOrderId;

              // Custom handleAssign for change mode - uses transxOrder ID as ppdPoId
              const handleChangeModeAssign = async () => {
                if (!changeModeSelectedRFQ) {
                  toast.error('Please select a transport request to assign');
                  return;
                }

                if (!transxOrderId) {
                  toast.error('Order ID is missing');
                  return;
                }

                try {
                  const { data: mutationData } = await connectOrderToRFQ({
                    variables: {
                      input: {
                        ppdPoId: transxOrderId,
                        rfqId: changeModeSelectedRFQ,
                      },
                    },
                  });

                  if (mutationData?.connectOrderToRFQ?.success) {
                    toast.success(
                      mutationData.connectOrderToRFQ.message || 'RFQ connected successfully'
                    );
                    // Exit change mode
                    setOrderInChangeMode(null);
                    setChangeModeSelectedRFQ(null);
                    // Refetch order details
                    refetchOrderDetails?.();
                  } else {
                    toast.error(
                      mutationData?.connectOrderToRFQ?.message || 'Failed to connect RFQ'
                    );
                  }
                } catch (error: any) {
                  console.error('Error connecting RFQ:', error);
                  toast.error(error.message || 'Failed to connect RFQ');
                }
              };

              return (
                <div key={transxOrder.id || transxOrder.transxId || index}>
                  <SellerOrderSummary
                    orderData={transxOrder}
                    connectedOrdersData={connectedOrdersData}
                    vendor={transxOrder.transx || vendor}
                    isInTransit={orderIsInTransit}
                    isProcessing={isProcessing}
                    quoteData={quoteData}
                    rfqData={rfqData}
                    refetchOrderDetails={refetchOrderDetails}
                    refetchConnectedOrders={refetchConnectedOrders}
                    poId={transxOrder.id}
                    packageDetails={filteredPackageDetails}
                    onDisconnect={async (rfqId) => {
                      const { data } = await disconnectOrderFromRFQ({
                        variables: { input: { rfqId } },
                      });
                      if (data?.disconnectOrderFromRFQ?.success) {
                        toast.success(data.disconnectOrderFromRFQ.message || 'Disconnected successfully');
                        refetchOrderDetails?.();
                      } else {
                        toast.error(data?.disconnectOrderFromRFQ?.message || 'Failed to disconnect order from RFQ');
                        throw new Error(data?.disconnectOrderFromRFQ?.message || 'Failed to disconnect');
                      }
                    }}
                    onChangeRFQ={(orderData) => {
                      setOrderInChangeMode(transxOrderId);
                      setChangeModeSelectedRFQ(null);
                    }}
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
                          toast.error(data?.updateOrder?.message || 'Failed to update order status');
                        } else {
                          // toast.success(data?.updateOrder?.message || 'Order status updated to Processing');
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
                    // Props for ThirdPartySection when in change mode
                    showChangeSection={isInChangeMode}
                    rfqs={isInChangeMode ? rfqs : undefined}
                    searchTerm={isInChangeMode ? searchTerm : undefined}
                    setSearchTerm={isInChangeMode ? setSearchTerm : undefined}
                    selectedRFQ={isInChangeMode ? changeModeSelectedRFQ : undefined}
                    handleToggleSelect={isInChangeMode ? (rfqId: string) => {
                      setChangeModeSelectedRFQ((prev) => (prev === rfqId ? null : rfqId));
                    } : undefined}
                    handleAssign={isInChangeMode ? handleChangeModeAssign : undefined}
                    isassigning={isInChangeMode ? false : undefined}
                    getVendorName={isInChangeMode ? getVendorName : undefined}
                    getBoxCount={isInChangeMode ? getBoxCount : undefined}
                    rfqloading={isInChangeMode ? rfqloading : undefined}
                    readyItems={isInChangeMode ? readyItems : undefined}
                    mainOrderData={orderData}
                    bottomContent={renderTradeDocsForOrder?.(transxOrder.id || transxOrder.transxId || '', transxOrder.orderStatus || '', transxOrder)}
                    showReviewSection={index === 0 && transxOrdersToRender.every((t: any) => t.orderStatus === 'DELIVERED')}
                  />
                </div>
              );
            })}
            {shouldShowCompletedSellerSummaryCard && (
              <SellerOrderSummary
                orderData={sellerSummaryOrder}
                connectedOrdersData={connectedOrdersData}
                vendor={sellerSummaryOrder?.seller || vendor}
                isProcessing={isProcessing}
                quoteData={quoteData}
                rfqData={rfqData}
                refetchOrderDetails={refetchOrderDetails}
                refetchConnectedOrders={refetchConnectedOrders}
                poId={sellerSummaryOrder?.id || poId}
                packageDetails={orderData?.packageDetails}
                mainOrderData={sellerSummaryOrder}
                displayReviewStep="seller"
                summaryOnly
                showReviewSection={false}
              />
            )}
          </div>
        ) : null;
      })()}

      {/* Disconnect RFQ confirmation modal (unconverted RFQ Cancel) */}
      {showDisconnectModal && (
        <ConfirmationModal
          title="Confirm Disconnect"
          subtitle="Are you sure you want to disconnect?"
          btnName1="Yes"
          btnName2="No"
          loading={disconnectLoading}
          onClose={() => {
            setShowDisconnectModal(false);
            setRfqToDisconnect(null);
          }}
          successHandler={async () => {
            if (!rfqToDisconnect?.id) return;
            setDisconnectLoading(true);
            try {
              const { data } = await disconnectOrderFromRFQ({
                variables: { input: { rfqId: rfqToDisconnect.id } },
              });
              if (data?.disconnectOrderFromRFQ?.success) {
                toast.success(data.disconnectOrderFromRFQ.message || 'Disconnected successfully');
                refetchOrderDetails?.();
                setShowDisconnectModal(false);
                setRfqToDisconnect(null);
              } else {
                toast.error(data?.disconnectOrderFromRFQ?.message || 'Failed to disconnect');
              }
            } catch (err: any) {
              console.error('Error disconnecting RFQ:', err);
              toast.error(err?.message || 'Failed to disconnect');
            } finally {
              setDisconnectLoading(false);
            }
          }}
        />
      )}
    </div>
  );
}
