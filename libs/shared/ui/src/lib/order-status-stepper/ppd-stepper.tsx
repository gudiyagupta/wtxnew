'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import styles from './order-status-stepper.module.css';
import { getInboundProgress, getTransxProgress } from './progress-utils';

interface Timeline {
  ACCEPTED?: boolean;
  PAYMENT_INITIATED?: boolean;
  PAYMENT_PROCESSING?: boolean;
  PAYMENT_VERIFIED?: boolean;
  ON_HOLD?: boolean;
  PROCESS?: boolean;
  DELIVER_TO_PPD?: boolean;
  DELIVERED_TO_PPD?: boolean;
  PROCESSING?: boolean;
  READY_FOR_PICKUP?: boolean;
  READY_FOR_PICKUP_SELLER?: boolean;
  READY_FOR_PICKUP_PPD?: boolean;
  IN_TRANSIT?: boolean;
  IN_TRANSIT_PPD?: boolean;
  DELIVERED?: boolean;
  TotalInboundUnits?: number;
  InboundDelivered?: number;
  InboundInTransit?: number;
  TotalTransxUnits?: number;
  TransxDelivered?: number;
  TransxInTransit?: number;
  TransxReadyForPickUp?: number;
}

interface AitTimeline {
  requestCreated?: boolean;
  intentFeePaid?: boolean;
  goxReview?: boolean;
  escrowPayment?: boolean;
  orderCreated?: boolean;
}

interface OrderStatusStepperProps {
  currentStatus?: string;
  timeline?: Timeline | AitTimeline;
  steps?: string[];
  communicationStageCount?: number;
  className?: string;
}

// Map API status values to display steps - now dynamic based on provided steps
const mapApiStatusToStep = (apiStatus: string, steps: string[]): string => {
  if (!apiStatus) return steps[0] || 'Accepted';

  const statusUpper = apiStatus.toUpperCase();

  // Map API statuses to step names - try to match with provided steps
  const statusToStepMap: Record<string, string[]> = {
    ACCEPTED: ['Accepted'],
    COMMISSIONING_STAGE: ['Accepted'],
    REQUEST_CREATED: ['Request Created'],
    INTENT_FEE_PAID: ['Intent Fee Paid'],
    GOX_REVIEW: ['GoX Review'],
    PENDING_GOX_REVIEW: ['GoX Review'],
    'UNDER GOX REVIEW': ['GoX Review'],
    ESCROW_PAYMENT: ['Escrow Payment'],
    PAYMENT_PENDING: ['Escrow Payment'],
    GOX_APPROVED_AWAITING_PAYMENT: ['Escrow Payment'],
    ORDER_CREATED: ['Order Created'],
    TRANSFERRED: ['Order Created'],
    PAYMENT_INITIATED: ['Payment Initiated'],
    PAYMENT_PROCESSING: ['Payment Verified'],
    PAYMENT_VERIFIED: ['Payment Verified'],
    ON_HOLD: ['On Hold'],
    PROCESS: ['Process'],
    DELIVER_TO_PPD: ['Deliver to PPD'],
    DELIVERED_TO_PPD: ['Deliver to PPD'],
    PROCESSING: ['Processing'],
    READY_FOR_PICKUP: [
      'Ready To Pick-up',
      'Ready To Pick-up',
      'Ready for Pickup',
    ],
    READY_FOR_PICKUP_SELLER: [
      'Ready To Pick-up',
      'Ready To Pick-up',
      'Ready for Pickup',
    ],
    READY_FOR_PICKUP_BUYER: [
      'Ready To Pick-up',
      'Ready To Pick-up',
      'Ready for Pickup',
    ],
    READY_FOR_PICKUP_PPD: [
      'Ready To Pick-up',
      'Ready To Pick-up',
      'Ready for Pickup',
    ],
    IN_TRANSIT: ['In Transit', 'In Transport'],
    IN_TRANSIT_PPD: ['In Transit', 'In Transport'],
    DELIVERED: ['Delivered'],
    OPEN: ['Accepted'],
    PAYMENT_FAILED: ['Payment Initiated'],
  };

  const possibleSteps = statusToStepMap[statusUpper];
  if (possibleSteps) {
    // Find the first matching step in the provided steps array
    for (const stepName of possibleSteps) {
      const found = steps.find(
        (s) => s.toLowerCase() === stepName.toLowerCase()
      );
      if (found) return found;
    }
  }

  return steps[0] || 'Accepted';
};

export function PpdStepper({
  currentStatus = 'Accepted',
  timeline,
  steps = [
    'Accepted',
    'Payment Initiated',
    'Payment Verified',
    'On Hold',
    'Process',
    'Deliver to PPD',
    'Processing',
    'Ready for Pickup',
    'In Transport',
    'Delivered',
  ],
  communicationStageCount = 2,
  className = '',
}: OrderStatusStepperProps) {
  const stepperStepsRef = useRef<HTMLDivElement>(null);
  const stepperContainerRef = useRef<HTMLDivElement>(null);
  const [lineStyle, setLineStyle] = useState<{ left: string; width: string }>({
    left: '7px',
    width: 'calc(100% - 14px)',
  });
  const [stageLabelPositions, setStageLabelPositions] = useState<{
    communicationLeft: string;
    deliveryLeft: string;
  }>({
    communicationLeft: '0px',
    deliveryLeft: '0px',
  });
  const inboundProgress = getInboundProgress(timeline);
  const transxProgress = getTransxProgress(
    timeline,
    inboundProgress.inboundComplete
  );

  // Map timeline keys to step names, then find index in steps array
  const getStepIndexFromTimeline = useMemo((): number => {
    if (!timeline) return -1;

    // Check if this is an AIT timeline (has requestCreated/intentFeePaid/goxReview/escrowPayment/orderCreated)
    const aitTimeline = timeline as AitTimeline;
    if ('requestCreated' in timeline || 'intentFeePaid' in timeline) {
      // AIT-specific timeline mapping
      if (aitTimeline.orderCreated === true) {
        const index = steps.findIndex((s) =>
          s.toLowerCase().includes('order created')
        );
        if (index >= 0) return index;
      }
      if (aitTimeline.escrowPayment === true) {
        const index = steps.findIndex((s) =>
          s.toLowerCase().includes('escrow payment')
        );
        if (index >= 0) return index;
      }
      if (aitTimeline.goxReview === true) {
        const index = steps.findIndex((s) =>
          s.toLowerCase().includes('gox review')
        );
        if (index >= 0) return index;
      }
      if (aitTimeline.intentFeePaid === true) {
        const index = steps.findIndex((s) =>
          s.toLowerCase().includes('intent fee paid')
        );
        if (index >= 0) return index;
      }
      if (aitTimeline.requestCreated === true) {
        const index = steps.findIndex((s) =>
          s.toLowerCase().includes('request created')
        );
        if (index >= 0) return index;
      }
      return -1;
    }

    // Map timeline keys to step names (in priority order - check most advanced first)
    if (timeline.DELIVERED === true) {
      const index = steps.findIndex((s) =>
        s.toLowerCase().includes('delivered')
      );
      if (index >= 0) return index;
    }
    if (timeline.IN_TRANSIT === true || timeline.IN_TRANSIT_PPD === true) {
      const index = steps.findIndex(
        (s) =>
          s.toLowerCase().includes('transit') ||
          s.toLowerCase().includes('transport')
      );
      if (index >= 0) return index;
    }
    if (
      timeline.READY_FOR_PICKUP === true ||
      timeline.READY_FOR_PICKUP_SELLER === true ||
      timeline.READY_FOR_PICKUP_PPD === true
    ) {
      const index = steps.findIndex(
        (s) =>
          s.toLowerCase().includes('pick') || s.toLowerCase().includes('pickup')
      );
      if (index >= 0) return index;
    }
    if (timeline.PROCESSING === true) {
      const index = steps.findIndex((s) => s.toLowerCase() === 'processing');
      if (index >= 0) return index;
    }
    if (timeline.DELIVER_TO_PPD === true || timeline.DELIVERED_TO_PPD === true) {
      const index = steps.findIndex(
        (s) =>
          s.toLowerCase().includes('deliver to ppd') ||
          (s.toLowerCase().includes('deliver') &&
            s.toLowerCase().includes('ppd'))
      );
      if (index >= 0) return index;
    }
    if (timeline.PROCESS === true) {
      const index = steps.findIndex((s) => s.toLowerCase() === 'process');
      if (index >= 0) return index;
    }
    if (timeline.ON_HOLD === true) {
      const index = steps.findIndex(
        (s) =>
          s.toLowerCase().includes('hold') ||
          s.toLowerCase().includes('on hold')
      );
      if (index >= 0) return index;
    }
    if (
      timeline.PAYMENT_PROCESSING === true ||
      timeline.PAYMENT_VERIFIED === true
    ) {
      const index = steps.findIndex(
        (s) =>
          s.toLowerCase().includes('payment verified') ||
          s.toLowerCase().includes('verified')
      );
      if (index >= 0) return index;
    }
    if (timeline.PAYMENT_INITIATED === true) {
      const index = steps.findIndex(
        (s) =>
          s.toLowerCase().includes('payment initiated') ||
          s.toLowerCase().includes('initiated')
      );
      if (index >= 0) return index;
    }
    if (timeline.ACCEPTED === true) {
      const index = steps.findIndex((s) => s.toLowerCase() === 'accepted');
      if (index >= 0) return index;
    }
    return -1;
  }, [timeline, steps]);

  // Map current status to step name
  const currentStepName = mapApiStatusToStep(currentStatus, steps);

  // Calculate current step index based on timeline or status
  let currentStepIndex = -1;

  if (timeline) {
    // Determine active step from timeline using dynamic mapping
    currentStepIndex = getStepIndexFromTimeline;
  } else {
    // Fallback to status-based calculation
    currentStepIndex = steps.findIndex(
      (step) => step.toLowerCase() === currentStepName.toLowerCase()
    );
  }

  const activeStepIndex = currentStepIndex >= 0 ? currentStepIndex : 0;
  const processIndex = steps.findIndex((s) => s.toLowerCase() === 'process');
  const deliverToPpdIndex = steps.findIndex(
    (s) =>
      s.toLowerCase().includes('deliver to ppd') ||
      (s.toLowerCase().includes('deliver') && s.toLowerCase().includes('ppd'))
  );
  const processingIndex = steps.findIndex(
    (s) => s.toLowerCase() === 'processing'
  );
  const readyForPickupIndex = steps.findIndex(
    (s) =>
      s.toLowerCase().includes('pick') || s.toLowerCase().includes('pickup')
  );
  const inTransitIndex = steps.findIndex(
    (s) =>
      s.toLowerCase().includes('transit') || s.toLowerCase().includes('transport')
  );
  const deliveredIndex = steps.findIndex((s) =>
    s.toLowerCase().includes('delivered')
  );
  if (transxProgress.useTransxProgress) {
    if (transxProgress.fullyDelivered && deliveredIndex >= 0) {
      currentStepIndex = deliveredIndex;
    } else if (transxProgress.inTransitTotal > 0 && inTransitIndex >= 0) {
      currentStepIndex = inTransitIndex;
    } else if (transxProgress.readyTotal > 0 && readyForPickupIndex >= 0) {
      currentStepIndex = readyForPickupIndex;
    }
  }

  // Calculate line position based on actual marker positions
  useEffect(() => {
    const calculateLinePosition = () => {
      if (!stepperStepsRef.current || !stepperContainerRef.current) return;

      const stepElements = stepperStepsRef.current.children;
      if (stepElements.length === 0) return;

      const firstStep = stepElements[0] as HTMLElement;
      const lastStep = stepElements[stepElements.length - 1] as HTMLElement;

      // Find markers using data attribute for reliable selection
      const firstMarker = firstStep.querySelector(
        '[data-marker="true"]'
      ) as HTMLElement;
      const lastMarker = lastStep.querySelector(
        '[data-marker="true"]'
      ) as HTMLElement;

      if (!firstMarker || !lastMarker) return;

      const firstMarkerRect = firstMarker.getBoundingClientRect();
      const lastMarkerRect = lastMarker.getBoundingClientRect();
      // Calculate relative to stepperContainer (where the line is positioned)
      const containerRect = stepperContainerRef.current.getBoundingClientRect();

      // Calculate center positions relative to stepperContainer
      const firstMarkerCenter =
        firstMarkerRect.left + firstMarkerRect.width / 2 - containerRect.left;
      const lastMarkerCenter =
        lastMarkerRect.left + lastMarkerRect.width / 2 - containerRect.left;
      const lineWidth = lastMarkerCenter - firstMarkerCenter;

      // Ensure line doesn't extend beyond marker centers
      setLineStyle({
        left: `${firstMarkerCenter}px`,
        width: `${lineWidth}px`,
      });

      // Calculate stage label positions
      // Communication stage ends at communicationStageCount - 1
      // Delivery stage starts at communicationStageCount
      const communicationEndIndex = Math.min(communicationStageCount - 1, stepElements.length - 1);
      const deliveryStartIndex = Math.min(communicationStageCount, stepElements.length - 1);
      
      const communicationEndStep = stepElements[communicationEndIndex] as HTMLElement;
      const deliveryStartStep = stepElements[deliveryStartIndex] as HTMLElement;
      
      const communicationEndMarker = communicationEndStep?.querySelector(
        '[data-marker="true"]'
      ) as HTMLElement;
      const deliveryStartMarker = deliveryStartStep?.querySelector(
        '[data-marker="true"]'
      ) as HTMLElement;

      if (communicationEndMarker && deliveryStartMarker) {
        const communicationEndMarkerRect = communicationEndMarker.getBoundingClientRect();
        const deliveryStartMarkerRect = deliveryStartMarker.getBoundingClientRect();
        
        const communicationEndCenter =
          communicationEndMarkerRect.left + communicationEndMarkerRect.width / 2 - containerRect.left;
        const deliveryStartCenter =
          deliveryStartMarkerRect.left + deliveryStartMarkerRect.width / 2 - containerRect.left;
        
        setStageLabelPositions({
          communicationLeft: `${firstMarkerCenter}px`,
          deliveryLeft: `${deliveryStartCenter}px`,
        });
      }
    };

    // Small delay to ensure DOM is fully rendered
    const timeoutId = setTimeout(calculateLinePosition, 0);

    // Recalculate on window resize
    window.addEventListener('resize', calculateLinePosition);

    // Use ResizeObserver to watch for container size changes
    let resizeObserver: ResizeObserver | null = null;
    if (stepperContainerRef.current) {
      resizeObserver = new ResizeObserver(calculateLinePosition);
      resizeObserver.observe(stepperContainerRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', calculateLinePosition);
      if (resizeObserver && stepperContainerRef.current) {
        resizeObserver.unobserve(stepperContainerRef.current);
      }
    };
  }, [currentStatus, steps, communicationStageCount]);

  // Use timeline data if available to determine completed steps
  const isStepCompleted = (index: number): boolean => {
    if (timeline && index < steps.length) {
      const stepName = steps[index].toLowerCase();

      // Check if this is an AIT timeline (has requestCreated/intentFeePaid/goxReview/escrowPayment/orderCreated)
      const aitTimeline = timeline as AitTimeline;
      if ('requestCreated' in timeline || 'intentFeePaid' in timeline) {
        // AIT-specific step completion
        if (stepName.includes('request created')) {
          return aitTimeline.requestCreated === true;
        }
        if (stepName.includes('intent fee paid')) {
          return aitTimeline.intentFeePaid === true;
        }
        if (stepName.includes('gox review')) {
          return aitTimeline.goxReview === true;
        }
        if (stepName.includes('escrow payment')) {
          return aitTimeline.escrowPayment === true;
        }
        if (stepName.includes('order created')) {
          return aitTimeline.orderCreated === true;
        }
        return false;
      }

      // PPD/Transx timeline checks
      if (stepName.includes('accepted')) {
        return timeline.ACCEPTED === true;
      }
      if (
        stepName.includes('payment initiated') ||
        stepName.includes('initiated')
      ) {
        return timeline.PAYMENT_INITIATED === true;
      }
      if (
        stepName.includes('payment verified') ||
        stepName.includes('verified')
      ) {
        return (
          timeline.PAYMENT_PROCESSING === true ||
          timeline.PAYMENT_VERIFIED === true
        );
      }
      if (stepName.includes('hold') || stepName.includes('on hold')) {
        return timeline.ON_HOLD === true;
      }
      if (stepName === 'process') {
        return timeline.PROCESS === true;
      }
      if (
        stepName.includes('deliver to ppd') ||
        (stepName.includes('deliver') && stepName.includes('ppd'))
      ) {
        return inboundProgress.useInboundProgress
          ? inboundProgress.delivered > 0
          : timeline.DELIVER_TO_PPD === true || timeline.DELIVERED_TO_PPD === true;
      }
      if (stepName === 'processing') {
        return timeline.PROCESSING === true;
      }
      if (stepName.includes('pick') || stepName.includes('pickup')) {
        return (
          timeline.READY_FOR_PICKUP === true ||
          timeline.READY_FOR_PICKUP_SELLER === true ||
          timeline.READY_FOR_PICKUP_PPD === true
        );
      }
      if (stepName.includes('transit') || stepName.includes('transport')) {
        return timeline.IN_TRANSIT === true || timeline.IN_TRANSIT_PPD === true;
      }
      if (stepName.includes('delivered')) {
        return timeline.DELIVERED === true;
      }
    }
    // Fallback to index-based completion
    return index < activeStepIndex;
  };

  const isStepActive = (index: number): boolean => {
    return index === activeStepIndex;
  };

  // Calculate progress width based on timeline or status
  const calculateProgressWidth = (): string => {
    if (timeline) {
      if (
        inboundProgress.useInboundProgress &&
        processIndex >= 0 &&
        deliverToPpdIndex >= 0 &&
        (activeStepIndex === deliverToPpdIndex ||
          (activeStepIndex >= processIndex &&
            activeStepIndex < (processingIndex >= 0 ? processingIndex : steps.length)))
      ) {
        const totalSteps = steps.length - 1;
        const baseRatio = processIndex / totalSteps;
        const progressRatio = baseRatio + inboundProgress.progress * (1 / totalSteps);
        return `${Math.min(progressRatio * 100, 100)}%`;
      }

      if (
        transxProgress.useTransxProgress &&
        processingIndex >= 0 &&
        readyForPickupIndex >= 0 &&
        inTransitIndex >= 0
      ) {
        const totalSteps = steps.length - 1;
        const baseProcessing = processingIndex / totalSteps;
        const baseReady = readyForPickupIndex / totalSteps;
        const baseInTransit = inTransitIndex / totalSteps;

        if (activeStepIndex >= inTransitIndex) {
          const progressRatio =
            baseInTransit + transxProgress.progressToDelivered * (1 / totalSteps);
          return `${Math.min(progressRatio * 100, 100)}%`;
        }

        if (activeStepIndex >= readyForPickupIndex) {
          const progressRatio =
            baseReady + transxProgress.progressToInTransit * (1 / totalSteps);
          return `${Math.min(progressRatio * 100, 100)}%`;
        }

        if (activeStepIndex >= processingIndex) {
          const progressRatio =
            baseProcessing + transxProgress.progressToReady * (1 / totalSteps);
          return `${Math.min(progressRatio * 100, 100)}%`;
        }
      }

      // Find the highest completed step index using dynamic mapping
      const highestCompletedIndex = getStepIndexFromTimeline;

      if (highestCompletedIndex < 0) return '0px';
      if (highestCompletedIndex === 0) {
        return `${(1 / (steps.length - 1)) * 100}%`;
      }
      const progress =
        ((highestCompletedIndex + 0.5) / (steps.length - 1)) * 100;
      return `${Math.min(progress, 100)}%`;
    }

    // Fallback to status-based calculation
    if (activeStepIndex === 0) {
      return '0px';
    }

    // Find the index of "Ready for Pickup" or similar step for cutoff
    const readyForPickupCutoffIndex = steps.findIndex(
      (s) =>
        s.toLowerCase().includes('pick') || s.toLowerCase().includes('pickup')
    );

    // Special case: when active step is beyond "Ready for Pickup",
    // progress extends only to "Ready for Pickup"
    const progressStep =
      readyForPickupCutoffIndex >= 0 && activeStepIndex > readyForPickupCutoffIndex
        ? readyForPickupCutoffIndex
        : activeStepIndex;

    // Calculate the distance from the start (center of first marker) to the center of the progress step
    // The line container spans from first marker center to last marker center
    // To reach center of step at index N, we need: N / (totalSteps - 1) of the container width
    const totalSteps = steps.length;
    const progressRatio = progressStep / (totalSteps - 1);

    // Width is simply a percentage of the line container (which is already constrained to marker centers)
    return `${progressRatio * 100}%`;
  };

  // Find the index of "Ready for Pickup" step for cutoff line
  // Show the diagonal cutoff line when progress reaches "Ready for Pickup" or beyond
  const showCutoffLine =
    readyForPickupIndex >= 0 && activeStepIndex >= readyForPickupIndex;

  const getStepLabel = (step: string): string => {
    const showInboundProgressCount = inboundProgress.total > 1;
    const showTransxProgressCount = transxProgress.total > 1;

    if (
      inboundProgress.useInboundProgress &&
      deliverToPpdIndex >= 0 &&
      step.toLowerCase().includes('deliver') &&
      step.toLowerCase().includes('ppd')
    ) {
      return showInboundProgressCount
        ? `(${inboundProgress.delivered}/${inboundProgress.total}) Deliver to PPD`
        : 'Deliver to PPD';
    }
    if (transxProgress.useTransxProgress) {
      if (
        readyForPickupIndex >= 0 &&
        step.toLowerCase().includes('pick')
      ) {
        return showTransxProgressCount
          ? `(${transxProgress.readyTotal}/${transxProgress.total}) Ready for Pickup`
          : 'Ready for Pickup';
      }
      if (
        inTransitIndex >= 0 &&
        (step.toLowerCase().includes('transit') ||
          step.toLowerCase().includes('transport'))
      ) {
        return showTransxProgressCount
          ? `(${transxProgress.inTransitTotal}/${transxProgress.total}) In Transport`
          : 'In Transport';
      }
      if (
        deliveredIndex >= 0 &&
        step.toLowerCase().includes('delivered')
      ) {
        return showTransxProgressCount
          ? `(${transxProgress.delivered}/${transxProgress.total}) Delivered`
          : 'Delivered';
      }
    }
    return step;
  };

  return (
    <div className={`${styles.progressTracker} ${styles.ppdProgressTracker} ${className}`}>
    <div className={styles.stageLabelsContainer}>
      <div
        className={`${styles.stageLabelWrapper} ${styles.stageLabelCommunication}`}
        style={{ left: stageLabelPositions.communicationLeft }}
      >
        <div className={styles.stageLabel}>Communication Stage</div>
      </div>
      <div
        className={`${styles.stageLabelWrapper} ${styles.stageLabelDelivery}`}
        style={{ left: stageLabelPositions.deliveryLeft }}
      >
        <div className={styles.stageLabel}>Delivery Stage</div>
      </div>
    </div>
    <div ref={stepperContainerRef} className={styles.stepperContainer}>
      <div ref={stepperStepsRef} className={styles.stepperSteps}>
        {steps.map((step: string, index: number) => {
          const completed = isStepCompleted(index);
          const active = isStepActive(index);
          // Special handling: "In Transport" (index 6) and later steps show as inactive even when active
          // Progress line stops at "Ready for Pickup" (index 5)
          const shouldShowAsActive = completed || (active && index <= 5);
          
          return (
            <div key={step} className={styles.stepperStep}>
              <div 
                data-marker="true"
                className={`${styles.stepMarker} ${
                  shouldShowAsActive ? styles.stepMarkerActive : styles.stepMarkerInactive
                }`}
              ></div>
              <span 
                className={`${styles.stepLabel} ${
                  shouldShowAsActive ? styles.stepLabelActive : styles.stepLabelInactive
                }`}
              >
                {getStepLabel(step)}
              </span>
            </div>
          );
        })}
      </div>
      {/* Base line and progress fill overlay */}
      <div 
        className={styles.stepperLine}
        style={lineStyle}
      >
        <div 
          className={styles.stepperLineFill}
          style={{ 
            width: calculateProgressWidth()
          }}
        >
          {showCutoffLine && (
            <div className={styles.cutoffLine}></div>
          )}
        </div>
      </div>
    </div>
  </div>
  );
}

export default PpdStepper;
