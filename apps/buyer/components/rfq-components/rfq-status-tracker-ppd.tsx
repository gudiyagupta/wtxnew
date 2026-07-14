'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CURRENT_ORDER_STATUS_BY_ORDER_ID } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { UPDATE_ONHOLD_STATUS } from 'apps/buyer/graphql/queries/order';
import toast from 'react-hot-toast';
import MaterialProvisioningCard from './material-provisioning-card';
import styles from './new-rfq.module.css';
import SellerOrderSummary from './seller-order-summary';
import { PpdStepper } from '@wtx/shared/ui';
import { ThirdPartySection } from './third-party-section';
import ThirdPartyLogisticsAccordion from './third-party-logistics-accordion';
import {
  areAllConnectedOrderReviewsSubmitted,
  getUniqueOrderRecords,
} from './connected-order-utils';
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
  rfqType,
  sourcing,
  poId,
  poType,
  onPostSecondaryMarket,
  onStartProcessing,
  onStatusUpdate,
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
  const [isProcessing, setIsProcessing] = useState(false);// Track multiple selected orders for each material
  const sellerOrdersToRender = useMemo(() => {
    const orderSellerOrders = Array.isArray(orderData?.sellerOrderDetails)
      ? orderData.sellerOrderDetails
      : [];

    if (orderSellerOrders.length > 0) {
      return getUniqueOrderRecords(orderSellerOrders);
    }

    if (poType !== 'Ppd') {
      return [];
    }

    const connectedSellerOrders = Array.isArray(connectedOrdersData?.sellerOrders)
      ? connectedOrdersData.sellerOrders
      : [];

    return getUniqueOrderRecords(connectedSellerOrders);
  }, [connectedOrdersData?.sellerOrders, orderData?.sellerOrderDetails, poType]);
  const transxOrdersToRender = useMemo(() => {
    const orderTransxOrders = Array.isArray(orderData?.transxOrderDetails)
      ? orderData.transxOrderDetails
      : [];

    if (orderTransxOrders.length > 0) {
      return getUniqueOrderRecords(orderTransxOrders);
    }

    if (poType !== 'Ppd') {
      return [];
    }

    const connectedTransxOrders = Array.isArray(connectedOrdersData?.transxOrders)
      ? connectedOrdersData.transxOrders
      : [];

    return getUniqueOrderRecords(connectedTransxOrders);
  }, [connectedOrdersData?.transxOrders, orderData?.transxOrderDetails, poType]);
  const pendingTransxRfqDetails = useMemo(() => {
    const convertedRfqIds = new Set(
      transxOrdersToRender
        .map((transxOrder: any) => transxOrder?.transxPo?.rfqId || transxOrder?.rfqId)
        .filter((rfqId: string | null | undefined): rfqId is string => Boolean(rfqId))
    );

    return (orderData?.transxRfqDetails || []).filter((rfq: any) => {
      const rfqId = rfq?.id || rfq?.rfqId;
      return Boolean(rfqId) && !convertedRfqIds.has(rfqId);
    });
  }, [orderData?.transxRfqDetails, transxOrdersToRender]);
  const hasPendingTransxRfqConnections =
    poType === 'Ppd' && pendingTransxRfqDetails.length > 0;
  const shouldShowSellerOrderCards =
    poType === 'Ppd' &&
    orderData?.remainingBoxes === 0 &&
    sellerOrdersToRender.length > 0;
  const ppdSummaryOrder = connectedOrdersData?.order || orderData;
  const allConnectedReviewsSubmitted = areAllConnectedOrderReviewsSubmitted(
    connectedOrdersData,
    ppdSummaryOrder || orderData
  );
  const shouldShowStandalonePpdSummaryCard =
    poType === 'Ppd' &&
    orderData?.remainingBoxes === 0 &&
    !hasPendingTransxRfqConnections &&
    sellerOrdersToRender.length === 0 &&
    transxOrdersToRender.length === 0 &&
    !!ppdSummaryOrder;
  const shouldShowCompletedPpdSummaryCard =
    poType === 'Ppd' &&
    orderData?.remainingBoxes === 0 &&
    !hasPendingTransxRfqConnections &&
    !!ppdSummaryOrder &&
    (sellerOrdersToRender.length > 0 || transxOrdersToRender.length > 0) &&
    allConnectedReviewsSubmitted;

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
  const shouldShowTransportArrangement =
    isProcessingStatus &&
    (Number(orderData?.remainingBoxes ?? 0) > 0 || isLivestockOrder);

  // Use the appropriate data based on which query was called
  const orderStatusData = orderStatusDataByOrderId;
  const refetchOrderStatus = refetchOrderStatusByOrderId;

  // API: Update OnHold Status
  const [updateOnholdStatusAction] = useMutation(UPDATE_ONHOLD_STATUS);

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
  const bspgSignal = [
    rfqType,
    sourcing,
    orderData?.sourcing,
    orderData?.serviceType,
    orderData?.title,
    orderData?.description,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();
  const isBspgFlow =
    bspgSignal.includes('BSPG') ||
    bspgSignal.includes('BSGP') ||
    bspgSignal.includes('FINAL PICKUP FROM PPD') ||
    bspgSignal.includes('BUYER > GOX');

  // Determine if this is PPD RFQ - check both sourcing and poType
  const isPpdrRFQ = poType === 'Ppd';
  const stepsToUse = ppdSteps;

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

  const summaryCardsToRender: Array<{
    key: string;
    showReviewSection: boolean;
    content: React.ReactElement;
    tradeDocsOrderId?: any;
    tradeDocsOrderStatus?: any;
    tradeDocsOrderDetails?: any;
  }> = [];

  if (shouldShowStandalonePpdSummaryCard) {
    const showReviewSection =
      sellerOrdersToRender.length === 0 && transxOrdersToRender.length === 0;

    summaryCardsToRender.push({
      key: `ppd-summary-${ppdSummaryOrder?.id || poId || 'default'}`,
      showReviewSection,
      content: (
        <SellerOrderSummary
          orderData={ppdSummaryOrder}
          connectedOrdersData={connectedOrdersData}
          vendor={ppdSummaryOrder?.ppd || vendor}
          isProcessing={isProcessing}
          quoteData={quoteData}
          rfqData={rfqData}
          refetchOrderDetails={refetchOrderDetails}
          refetchConnectedOrders={refetchConnectedOrders}
          poId={ppdSummaryOrder?.id || poId}
          packageDetails={orderData?.packageDetails}
          mainOrderData={ppdSummaryOrder}
          displayReviewStep="ppd"
          summaryOnly
          showReviewSection={showReviewSection}
        />
      ),
    });
  }

  transxOrdersToRender.forEach((transxOrder: any, index: number) => {
    const orderIsInTransit = transxOrder.orderStatus === 'IN_TRANSIT';
    const showReviewSection = index === 0;
    const transxCardOrderId = transxOrder.id || transxOrder.transxId || '';
    const transxCardOrderStatus = transxOrder.orderStatus || '';

    summaryCardsToRender.push({
      key: transxCardOrderId || `transx-${index}`,
      showReviewSection,
      tradeDocsOrderId: transxCardOrderId,
      tradeDocsOrderStatus: transxCardOrderStatus,
      tradeDocsOrderDetails: transxOrder,
      content: (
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
          packageDetails={orderData?.packageDetails}
          mainOrderData={orderData}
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
                refetchOrderDetails?.();
                await refetchOrderStatus();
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
          isBspgFlow={isBspgFlow}
          showReviewSection={showReviewSection}
          bottomContent={renderTradeDocsForOrder?.(transxCardOrderId, transxCardOrderStatus, transxOrder)}
        />
      ),
    });
  });

  sellerOrdersToRender.forEach((sellerOrder: any, index: number) => {
    const allTransxDelivered =
      transxOrdersToRender.length === 0 ||
      transxOrdersToRender.every((t: any) => t.orderStatus === 'DELIVERED');
    const showReviewSection = allTransxDelivered && index === 0;

    summaryCardsToRender.push({
      key: sellerOrder.id || sellerOrder.poId || `seller-${index}`,
      showReviewSection,
      content: (
        <SellerOrderSummary
          orderData={sellerOrder}
          connectedOrdersData={connectedOrdersData}
          vendor={sellerOrder.seller || vendor}
          isProcessing={isProcessing}
          quoteData={quoteData}
          rfqData={rfqData}
          refetchOrderDetails={refetchOrderDetails}
          refetchConnectedOrders={refetchConnectedOrders}
          poId={sellerOrder.id}
          packageDetails={sellerOrder?.packageDetails || orderData?.packageDetails}
          mainOrderData={orderData}
          displayReviewStep="seller"
          summaryOnly
          showReviewSection={showReviewSection}
        />
      ),
    });
  });

  if (shouldShowCompletedPpdSummaryCard) {
    summaryCardsToRender.push({
      key: `ppd-summary-complete-${ppdSummaryOrder?.id || poId || 'default'}`,
      showReviewSection: false,
      content: (
        <SellerOrderSummary
          orderData={ppdSummaryOrder}
          connectedOrdersData={connectedOrdersData}
          vendor={ppdSummaryOrder?.ppd || vendor}
          isProcessing={isProcessing}
          quoteData={quoteData}
          rfqData={rfqData}
          refetchOrderDetails={refetchOrderDetails}
          refetchConnectedOrders={refetchConnectedOrders}
          poId={ppdSummaryOrder?.id || poId}
          packageDetails={orderData?.packageDetails}
          mainOrderData={ppdSummaryOrder}
          displayReviewStep="ppd"
          summaryOnly
          showReviewSection={false}
        />
      ),
    });
  }

  // Preserve natural push order (ppd summary, then all transx/GoX cards
  // grouped together, then all seller cards grouped together) rather than
  // reordering by showReviewSection — that flag only marks which single
  // card should show the review UI, and sorting by it was scattering
  // same-type cards apart (e.g. GoX, Seller, Seller, GoX).
  const orderedSummaryCards = summaryCardsToRender;
  const reviewSummaryHostOrder =
    transxOrdersToRender[0] ||
    sellerOrdersToRender[0] ||
    (shouldShowStandalonePpdSummaryCard ? ppdSummaryOrder : null);
  const shouldHideExtraSummaryCards =
    reviewSummaryHostOrder?.orderStatus === 'DELIVERED' &&
    !allConnectedReviewsSubmitted;
  const hasFedexChildShipments =
    (Array.isArray(orderData?.fedexTranxOrder) && orderData.fedexTranxOrder.length > 0) ||
    (Array.isArray(orderData?.fedexChildOrderMeta) && orderData.fedexChildOrderMeta.length > 0);
  const hasActiveThirdPartyShipment =
    (Array.isArray(orderData?.deliveryData) && orderData.deliveryData.length > 0) ||
    hasFedexChildShipments;
  const visibleSummaryCards = shouldHideExtraSummaryCards
    ? orderedSummaryCards.filter((item) => item.showReviewSection)
    : orderedSummaryCards;
  const shouldShowMaterialProvisioningCard =
    orderStatusData?.getCurrentOrderStatus?.data?.orderStatus === 'PROCESS' ||
    hasPendingTransxRfqConnections;

  return (
    <div className={`${styles.progressTracker} ${className}`}>
      <PpdStepper
        currentStatus={statusToUse}
        timeline={timeline}
        steps={ppdSteps}
        communicationStageCount={PPD_COMMUNICATION_STAGE_COUNT}
      />
      {/* PPD pickup date message - show below timeline when Processing */}
      {statusToUse === 'PROCESSING' && orderData?.pickupDate && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            PPD has set the Pickup date for{' '}
            {new Date(orderData.pickupDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
          </p>
        </div>
      )}
      {statusToUse === 'PROCESSING' && !orderData?.pickupDate && orderData?.transportedBy === 'PPD' && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            Ready for pickup date is not yet specified by the PPD
          </p>
        </div>
      )}
      {(statusToUse === 'PAYMENT_INITIATED' || statusToUse === 'ON_HOLD' || statusToUse === 'PROCESS') && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            {statusToUse === 'PAYMENT_INITIATED'
              ? 'Payment is in Verification process please wait it might take 1-2 days'
              : statusToUse === 'ON_HOLD'
                ? 'Payment Verified. You can now start processing this order.'
                : statusToUse === 'PROCESS'
                  ? `${orderData?.additionalRequiredProduct?.filter((item: any) => item?.provider === 'Buyer')?.length ?? 0} Material you need to provide to ${orderData?.ppd?.businessName || 'PPD'}`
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
                      // toast.success(
                      //   data?.updateOrder?.message ||
                      //     'Order status updated to Processing'
                      // );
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
         ) : statusToUse === 'READY_FOR_PICKUP_BUYER' ||
    statusToUse === 'READY_FOR_PICKUP' ? (
              <button className={styles.secondaryButton}>Shipping Label</button>
            ) : (
              ''
            )}
          </div>
        </div>
      )}
      {/* Transport Arrangement Section */}
      {shouldShowTransportArrangement && (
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

      {
        (orderData?.logisticsBy === 'ThirdParty' || hasFedexChildShipments) && hasActiveThirdPartyShipment && (
          <ThirdPartyLogisticsAccordion orderData={orderData}
            currentStatus={orderStatusData?.getCurrentOrderStatus?.data?.orderStatus}
            tradeDocsSections={fedexTradeDocSections}
          />
        )
      }

      {/* PPD RFQ Material Provisioning Sections */}
      {shouldShowMaterialProvisioningCard && (
          <div className={styles.ppdMaterialSections}>
            <MaterialProvisioningCard orderData={orderData} refetchOrderDetails={refetchOrderDetails} />
          </div>
        )}
      {/* Seller Order Summary - Map available transx orders to show multiple cards */}
      {poType === 'Ppd' &&
        (shouldShowSellerOrderCards ||
          transxOrdersToRender.length > 0 ||
          shouldShowStandalonePpdSummaryCard ||
          shouldShowCompletedPpdSummaryCard) &&
        orderData?.remainingBoxes === 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              marginTop: '24px',
            }}
          >
            {visibleSummaryCards.map(({ key, content }: any) => (
              <React.Fragment key={key}>
                {content}
              </React.Fragment>
            ))}
          </div>
        )}
    </div>
  );
}
