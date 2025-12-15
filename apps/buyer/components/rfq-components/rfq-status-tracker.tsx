'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CURRENT_ORDER_STATUS, GET_CURRENT_ORDER_STATUS_BY_ORDER_ID } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { UPDATE_ONHOLD_STATUS } from 'apps/buyer/graphql/queries/order';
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
  sourcing,
  ppdrData,
}: RFQStatusTrackerProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeMaterialTabs, setActiveMaterialTabs] = useState<Record<string, string>>({});
  const [materialSearchQueries, setMaterialSearchQueries] = useState<Record<string, string>>({});
  const [connectedItems, setConnectedItems] = useState<Record<string, any>>({}); // Track connected items for each material
  const [expandedAccordions, setExpandedAccordions] = useState<Record<string, boolean>>({}); // Track expanded accordions
  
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

  // API: Update OnHold Status
  const [updateOnholdStatusAction] = useMutation(UPDATE_ONHOLD_STATUS);

  // Get status and timeline from API or use prop
  const apiStatus = orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;
  const timeline = orderStatusData?.getCurrentOrderStatus?.data?.timeline;
  const statusToUse = apiStatus || currentStatus;
  
  // Determine if this is PPD RFQ
  const isPpdrRFQ = sourcing === 'PpdrRFQ';
  const stepsToUse = isPpdrRFQ ? ppdSteps : allSteps;
  const communicationStageCount = isPpdrRFQ ? PPD_COMMUNICATION_STAGE_COUNT : COMMUNICATION_STAGE_COUNT;
  
  // Get materials that buyer needs to provide (provider === 'Buyer')
  const buyerMaterials = isPpdrRFQ && ppdrData?.getPPDRFQDetails?.data?.quote?.additionalRequiredProduct
    ? ppdrData.getPPDRFQDetails.data.quote.additionalRequiredProduct.filter(
        (material: any) => material.provider === 'Buyer' || material.provider === 'buyer'
      )
    : [];
  
  // Get PPD name for display
  const ppdName = isPpdrRFQ && ppdrData?.getPPDRFQDetails?.data?.quote?.ppdName
    ? ppdrData.getPPDRFQDetails.data.quote.ppdName
    : 'PPD';
  
  // Initialize with dummy connected items for demonstration
  useEffect(() => {
    if (isPpdrRFQ && buyerMaterials.length > 0) {
      // Use a function to check current state
      setConnectedItems(prev => {
        // Only add dummy data if no items are connected yet
        if (Object.keys(prev).length === 0) {
          const dummyConnectedItems: Record<string, any> = {};
          buyerMaterials.forEach((material: any, index: number) => {
            // Add dummy connected item for first material to show accordion
            if (index === 0) {
              dummyConnectedItems[index] = {
                id: 'PO3832033',
                projectHeading: 'Plastic Paper 200 Meter',
                postedDate: '24 Jan 2024',
                vendor: 'City Traders',
                status: 'Ready for Pickup',
                hasStatus: true,
                connectedProjectHeading: material.name === 'Plastic Paper -200 Meter' 
                  ? 'Can Drink Bottles - 100 ML - 1000' 
                  : 'Plastic Paper 200 Meter',
              };
              // Set accordion to expanded by default
              setExpandedAccordions(prevAcc => ({
                ...prevAcc,
                [index]: true,
              }));
            }
          });
          return Object.keys(dummyConnectedItems).length > 0 ? dummyConnectedItems : prev;
        }
        return prev;
      });
    }
  }, [isPpdrRFQ, buyerMaterials.length]);
  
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

  // Determine payment conditions based on timeline and status
  const shouldShowPayButton = () => {
    if (timeline) {
      // Don't show pay button if payment is already verified/processed
      if (timeline.PAYMENT_PROCESSING === true || timeline.ON_HOLD === true) {
        return false;
      }
      // Show pay button if:
      // 1. ACCEPTED is true but PAYMENT_INITIATED is false (ready to initiate payment)
      // 2. PAYMENT_INITIATED is true (payment initiated but not completed)
      return (timeline.ACCEPTED === true && timeline.PAYMENT_INITIATED === false) ||
             timeline.PAYMENT_INITIATED === true ||
             statusToUse === 'PAYMENT_INITIATED';
    }
    // Fallback: show if selected for payment and status allows it
    return isSelectedForPayment && (normalizedStatus === 'Accepted' || normalizedStatus === 'Payment Initiated');
  };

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
  
  // Helper function to set active tab for a material
  const setMaterialTab = (materialIndex: number, tab: string) => {
    setActiveMaterialTabs(prev => ({
      ...prev,
      [materialIndex]: tab,
    }));
  };
  
  // Helper function to get active tab for a material
  const getMaterialTab = (materialIndex: number) => {
    return activeMaterialTabs[materialIndex] || 'Find Product';
  };
  
  // Helper function to set search query for a material
  const setMaterialSearch = (materialIndex: number, query: string) => {
    setMaterialSearchQueries(prev => ({
      ...prev,
      [materialIndex]: query,
    }));
  };
  
  // Helper function to get search query for a material
  const getMaterialSearch = (materialIndex: number) => {
    return materialSearchQueries[materialIndex] || '';
  };
  
  // Helper function to handle item selection in Connect PO/RFQ tab
  const handleItemSelect = (materialIndex: number, item: any) => {
    setConnectedItems(prev => ({
      ...prev,
      [materialIndex]: item,
    }));
    // Auto-expand accordion when item is connected (default to true if not set)
    setExpandedAccordions(prev => ({
      ...prev,
      [materialIndex]: prev[materialIndex] !== false, // Default to true, only false if explicitly set
    }));
  };
  
  // Check if accordion should be expanded (default to true for connected items)
  const isAccordionExpanded = (materialIndex: number) => {
    if (!connectedItems[materialIndex]) return false;
    return expandedAccordions[materialIndex] !== false; // Default to true
  };
  
  // Helper function to toggle accordion
  const toggleAccordion = (materialIndex: number) => {
    setExpandedAccordions(prev => ({
      ...prev,
      [materialIndex]: !prev[materialIndex],
    }));
  };
  
  // Helper function to remove connected item
  const handleChangeItem = (materialIndex: number) => {
    setConnectedItems(prev => {
      const newItems = { ...prev };
      delete newItems[materialIndex];
      return newItems;
    });
  };
  
  // Sample data for PO/RFQ items (this would come from API in real implementation)
  const getSampleItems = (materialIndex: number) => {
    const materialName = buyerMaterials[materialIndex]?.name || '';
    return [
      {
        id: 'PO3832033',
        projectHeading: 'Plastic Paper 200 Meter',
        postedDate: '24 Jan 2024',
        vendor: 'City Traders',
        status: 'Ready for Pickup',
        hasStatus: true,
        connectedProjectHeading: materialName === 'Plastic Paper -200 Meter' 
          ? 'Can Drink Bottles - 100 ML - 1000' 
          : 'Plastic Paper 200 Meter',
      },
      {
        id: 'RFQ328320',
        projectHeading: 'Blue color Plastic Paper 200 Meter',
        postedDate: '25 Jan 2024',
        vendor: '—',
        status: '—',
        hasStatus: false,
        connectedProjectHeading: 'Blue color Plastic Paper 200 Meter',
      },
      {
        id: 'PO3832031',
        projectHeading: 'Blue color Plastic Paper 200 Meter',
        postedDate: '26 Jan 2024',
        vendor: 'Toptown Treader',
        status: 'On Hold',
        hasStatus: true,
        connectedProjectHeading: 'Blue color Plastic Paper 200 Meter',
      },
    ];
  };

  return (
    <div className={`${styles.progressTracker} ${className}`}>
      <div className={styles.stageLabelsContainer}>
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
      </div>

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

      {/* PPD RFQ Material Provisioning Sections - Show when Processing or after Start Processing */}
      {isPpdrRFQ && buyerMaterials.length > 0 && (
        timeline?.PROCESSING === true || 
        timeline?.READY_FOR_PICKUP_SELLER === true || 
        timeline?.READY_FOR_PICKUP_PPD === true ||
        timeline?.IN_TRANSIT === true ||
        timeline?.DELIVERED === true ||
        statusToUse === 'PROCESSING' ||
        statusToUse === 'PROCESS' ||
        statusToUse === 'READY_FOR_PICKUP_SELLER' ||
        statusToUse === 'READY_FOR_PICKUP_PPD' ||
        statusToUse === 'IN_TRANSIT' ||
        statusToUse === 'DELIVERED'
      ) ? (
        <div className={styles.ppdMaterialSections}>
          <div className={styles.materialHeader}>
            <h3 className={styles.materialHeaderTitle}>
              {buyerMaterials.length} Material your need to provide to {ppdName}
            </h3>
          </div>
          
          {buyerMaterials.map((material: any, materialIndex: number) => {
            const activeTab = getMaterialTab(materialIndex);
            const searchQuery = getMaterialSearch(materialIndex);
            
            return (
              <div key={materialIndex} className={styles.materialSection}>
                <div className={styles.materialSectionHeader}>
                  <h4 className={styles.materialName}>{material.name || `Material ${materialIndex + 1}`}</h4>
                </div>
                
                {/* Tabs */}
                <div className={styles.materialTabs}>
                  <button
                    className={`${styles.materialTab} ${activeTab === 'Find Product' ? styles.materialTabActive : ''}`}
                    onClick={() => setMaterialTab(materialIndex, 'Find Product')}
                  >
                    Find Product
                  </button>
                  <button
                    className={`${styles.materialTab} ${activeTab === 'Connect PO/RFQ' ? styles.materialTabActive : ''}`}
                    onClick={() => setMaterialTab(materialIndex, 'Connect PO/RFQ')}
                  >
                    Connect PO/RFQ
                  </button>
                  <button
                    className={`${styles.materialTab} ${activeTab === 'Arrange Transport' ? styles.materialTabActive : ''}`}
                    onClick={() => setMaterialTab(materialIndex, 'Arrange Transport')}
                  >
                    Arrange Transport
                  </button>
                </div>
                
                {/* Tab Content */}
                <div className={styles.materialTabContent}>
                  {activeTab === 'Find Product' && (
                    <div className={styles.materialTabPanel}>
                      <div className={styles.materialSearchBar}>
                        <input
                          type="text"
                          placeholder="Search by product name"
                          className={styles.materialSearchInput}
                          value={searchQuery}
                          onChange={(e) => setMaterialSearch(materialIndex, e.target.value)}
                        />
                        <button className={styles.materialSearchButton}>Search</button>
                        <button className={styles.materialChangeButton}>Change</button>
                      </div>
                      <div className={styles.materialTableContainer}>
                        <table className={styles.materialTable}>
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Project Heading</th>
                              <th>Posted Date</th>
                              <th>Vendor</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td colSpan={5} className={styles.materialTableEmpty}>
                                No products found. Search to find products.
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  
                  {activeTab === 'Connect PO/RFQ' && (
                    <div className={styles.materialTabPanel}>
                      <div className={styles.materialSearchBar}>
                        <input
                          type="text"
                          placeholder="Search by Quote ID or Name"
                          className={styles.materialSearchInput}
                          value={searchQuery}
                          onChange={(e) => setMaterialSearch(materialIndex, e.target.value)}
                        />
                        <select className={styles.materialFilterSelect}>
                          <option>Posted Date</option>
                        </select>
                        <select className={styles.materialFilterSelect}>
                          <option>Order Type</option>
                        </select>
                        <button className={styles.materialActionButton}>Post New Requirement</button>
                        <button 
                          className={styles.materialAssignButton}
                          onClick={() => {
                            // Find the selected item from radio buttons
                            const selectedRadio = document.querySelector(
                              `input[name="material-${materialIndex}"]:checked`
                            ) as HTMLInputElement;
                            if (selectedRadio) {
                              const itemIndex = Array.from(
                                document.querySelectorAll(`input[name="material-${materialIndex}"]`)
                              ).indexOf(selectedRadio);
                              const items = getSampleItems(materialIndex);
                              if (items[itemIndex]) {
                                handleItemSelect(materialIndex, items[itemIndex]);
                                toast.success('Item connected successfully');
                              }
                            } else {
                              toast.error('Please select an item first');
                            }
                          }}
                        >
                          Assign
                        </button>
                      </div>
                      <div className={styles.materialTableContainer}>
                        <table className={styles.materialTable}>
                          <thead>
                            <tr>
                              <th></th>
                              <th>ID</th>
                              <th>Project Heading</th>
                              <th>Posted Date</th>
                              <th>Vendor</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {getSampleItems(materialIndex).map((item, itemIndex) => {
                              const isSelected = connectedItems[materialIndex]?.id === item.id;
                              return (
                                <tr key={itemIndex}>
                                  <td>
                                    <input 
                                      type="radio" 
                                      name={`material-${materialIndex}`}
                                      checked={isSelected}
                                      onChange={() => {
                                        // Store selected item temporarily, will be connected on Assign click
                                      }}
                                    />
                                  </td>
                                  <td>{item.id}</td>
                                  <td className={styles.materialTableLink}>{item.projectHeading}</td>
                                  <td>{item.postedDate}</td>
                                  <td>{item.vendor}</td>
                                  <td>
                                    {item.hasStatus ? (
                                      <span className={styles.materialStatusBadge}>{item.status}</span>
                                    ) : (
                                      item.status
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      
                      {/* Accordion Cards for Connected Items */}
                      {connectedItems[materialIndex] && (
                        <div className={styles.connectedItemsAccordions}>
                          <div className={styles.connectedAccordion}>
                            <div 
                              className={styles.connectedAccordionHeader}
                              onClick={() => toggleAccordion(materialIndex)}
                            >
                              <div className={styles.connectedAccordionTitle}>
                                {material.name}, Connect PO/RFQ
                              </div>
                              <div className={styles.connectedAccordionActions}>
                                <button
                                  className={styles.connectedChangeButton}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleChangeItem(materialIndex);
                                    toast.success('Item disconnected. You can select a new item.');
                                  }}
                                >
                                  Change
                                </button>
                                <span className={styles.connectedAccordionIcon}>
                                  {isAccordionExpanded(materialIndex) ? '−' : '+'}
                                </span>
                              </div>
                            </div>
                            {isAccordionExpanded(materialIndex) && (
                              <div className={styles.connectedAccordionContent}>
                                <div className={styles.materialTableContainer}>
                                  <table className={styles.materialTable}>
                                    <thead>
                                      <tr>
                                        <th>ID</th>
                                        <th>Project Heading</th>
                                        <th>Posted Date</th>
                                        <th>Vendor</th>
                                        <th>Status</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      <tr>
                                        <td>{connectedItems[materialIndex].id}</td>
                                        <td className={styles.materialTableLink}>
                                          {connectedItems[materialIndex].connectedProjectHeading || connectedItems[materialIndex].projectHeading}
                                        </td>
                                        <td>{connectedItems[materialIndex].postedDate}</td>
                                        <td>{connectedItems[materialIndex].vendor}</td>
                                        <td>
                                          <div className={styles.statusCellContent}>
                                            {connectedItems[materialIndex].hasStatus ? (
                                              <span className={styles.materialStatusBadge}>
                                                {connectedItems[materialIndex].status}
                                              </span>
                                            ) : (
                                              <span>{connectedItems[materialIndex].status}</span>
                                            )}
                                            <button 
                                              className={styles.trackStatusButton}
                                              onClick={() => {
                                                // Navigate to track status page
                                                // This would navigate to the item's status tracker
                                                console.log('Track Status clicked for', connectedItems[materialIndex].id);
                                              }}
                                            >
                                              Track Status
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {activeTab === 'Arrange Transport' && (
                    <div className={styles.materialTabPanel}>
                      <div className={styles.materialSearchBar}>
                        <input
                          type="text"
                          placeholder="Search by Quote ID or Name"
                          className={styles.materialSearchInput}
                          value={searchQuery}
                          onChange={(e) => setMaterialSearch(materialIndex, e.target.value)}
                        />
                        <button className={styles.materialActionButton}>3rd Party Transport</button>
                        <button className={styles.materialActionButton}>Post New Requirement</button>
                        <button className={styles.materialAssignButton}>Assign</button>
                      </div>
                      <div className={styles.materialTableContainer}>
                        <table className={styles.materialTable}>
                          <thead>
                            <tr>
                              <th></th>
                              <th>ID</th>
                              <th>Project Heading</th>
                              <th>Posted Date</th>
                              <th>Vendor</th>
                              <th>No. of Box</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td>
                                <input type="checkbox" />
                              </td>
                              <td>PO3832033</td>
                              <td className={styles.materialTableLink}>Van Transport for London to Easton London</td>
                              <td>24 Jan 2024</td>
                              <td className={styles.materialTableLink}>Super Transport</td>
                              <td>50</td>
                            </tr>
                            <tr>
                              <td>
                                <input type="checkbox" />
                              </td>
                              <td>RFQ328320</td>
                              <td>Truck Transport for 1 Ton Raw materials</td>
                              <td>25 Jan 2024</td>
                              <td>—</td>
                              <td>50</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
