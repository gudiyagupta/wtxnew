'use client';

import React, { useRef, useEffect, useState } from 'react';
import styles from './order-status-stepper.module.css';
import { getTransxProgress } from './progress-utils';

// All steps in order based on the image
const allSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  'On Hold',
  'Processing',
  'Ready for Pickup',
  'In Transport',
  'Delivered',
];

// Communication Stage: first 3 steps (0-2): Accepted, Payment Initiated, Payment Verified
// Delivery Stage: remaining 5 steps (3-7): On Hold, Processing, Ready for Pickup, In Transport, Delivered
const COMMUNICATION_STAGE_COUNT = 3;

interface Timeline {
  ACCEPTED?: boolean;
  PAYMENT_INITIATED?: boolean;
  PAYMENT_PROCESSING?: boolean;
  PAYMENT_VERIFIED?: boolean;
  ON_HOLD?: boolean;
  PROCESSING?: boolean;
  READY_FOR_PICKUP?: boolean;
  READY_FOR_PICKUP_SELLER?: boolean;
  READY_FOR_PICKUP_BUYER?: boolean;
  READY_FOR_PICKUP_PPD?: boolean;
  IN_TRANSIT?: boolean;
  DELIVERED?: boolean;
  TotalTransxUnits?: number;
  TransxDelivered?: number;
  TransxInTransit?: number;
  TransxReadyForPickUp?: number;
}

interface OrderStatusStepperProps {
  currentStatus?: string;
  timeline?: Timeline;
  className?: string;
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
    PAYMENT_PROCESSING: 'Payment Verified',
    PAYMENT_VERIFIED: 'Payment Verified',
    ON_HOLD: 'On Hold',
    // 'PROCESS': 'Process',
    PROCESSING: 'Processing',
    PENDING_CONFIRMATION: 'Ready for Pickup',
    DRIVER_CONFIRMED: 'Ready for Pickup',
    REASSIGNMENT_REQUIRED: 'Ready for Pickup',
    READY_FOR_PICKUP: 'Ready for Pickup',
    READY_FOR_PICKUP_SELLER: 'Ready for Pickup',
    READY_FOR_PICKUP_BUYER: 'Ready for Pickup',
    READY_FOR_PICKUP_PPD: 'Ready for Pickup',
    IN_TRANSIT: 'In Transport',
    IN_TRANSIT_PPD: 'In Transport',
    DELIVERED: 'Delivered',
    OPEN: 'Accepted',
    PAYMENT_FAILED: 'Payment Initiated',
  };

  return statusMap[statusUpper] || 'Accepted';
};

export function OrderStatusStepper({
  currentStatus = 'Accepted',
  timeline,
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

  // Map current status to step name
  const currentStepName = mapApiStatusToStep(currentStatus);

   const hasTimeline = !!timeline && Object.values(timeline).some((v) => v === true);
  const transxProgress = getTransxProgress(timeline, hasTimeline);

  // Calculate current step index based on timeline or status
  let currentStepIndex = -1;

  if (hasTimeline) {
    // Determine active step from timeline
    if (timeline.DELIVERED === true) currentStepIndex = 7;
    else if (timeline.IN_TRANSIT === true) currentStepIndex = 6;
    else if (
      timeline.READY_FOR_PICKUP === true ||
      timeline.READY_FOR_PICKUP_SELLER === true ||
      timeline.READY_FOR_PICKUP_BUYER === true ||
      timeline.READY_FOR_PICKUP_PPD === true
    )
      currentStepIndex = 5;
    else if (timeline.PROCESSING === true) currentStepIndex = 4;
    else if (timeline.ON_HOLD === true) currentStepIndex = 3;
    else if (timeline.PAYMENT_PROCESSING === true)
      currentStepIndex = 2; // Payment Verified
    else if (timeline.PAYMENT_INITIATED === true) currentStepIndex = 1;
    else if (timeline.ACCEPTED === true) currentStepIndex = 0;
  } else {
    // Fallback to status-based calculation
    currentStepIndex = allSteps.findIndex((step) => step === currentStepName);
  }

  if (transxProgress.useTransxProgress) {
    if (transxProgress.fullyDelivered) currentStepIndex = 7;
    else if (transxProgress.hasStarted) currentStepIndex = 6;
    else if (transxProgress.readyTotal > 0) currentStepIndex = 5;
  }

  const activeStepIndex = currentStepIndex >= 0 ? currentStepIndex : 0;

  // Calculate line position based on actual marker positions
  useEffect(() => {
    const calculateLinePosition = () => {
      if (!stepperStepsRef.current || !stepperContainerRef.current) return;

      const steps = stepperStepsRef.current.children;
      if (steps.length === 0) return;

      const firstStep = steps[0] as HTMLElement;
      const lastStep = steps[steps.length - 1] as HTMLElement;
      const processingStep = steps[4] as HTMLElement;

      // Find markers using data attribute for reliable selection
      const firstMarker = firstStep.querySelector(
        '[data-marker="true"]'
      ) as HTMLElement;
      const lastMarker = lastStep.querySelector(
        '[data-marker="true"]'
      ) as HTMLElement;
      const processingMarker = processingStep?.querySelector(
        '[data-marker="true"]'
      ) as HTMLElement;

      if (!firstMarker || !lastMarker) return;

      const firstMarkerRect = firstMarker.getBoundingClientRect();
      const lastMarkerRect = lastMarker.getBoundingClientRect();
      const processingMarkerRect = processingMarker?.getBoundingClientRect();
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

      if (processingMarkerRect) {
        const processingMarkerCenter =
          processingMarkerRect.left +
          processingMarkerRect.width / 2 -
          containerRect.left;
        setStageLabelPositions({
          communicationLeft: `${firstMarkerCenter}px`,
          deliveryLeft: `${processingMarkerCenter}px`,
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
  }, [currentStatus]);

  // Use timeline data if available to determine completed steps
  const isStepCompleted = (index: number): boolean => {
    if (hasTimeline) {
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
        case 3: // Process (On Hold)
          return timeline.ON_HOLD === true;
        case 4: // Processing
          return timeline.PROCESSING === true;
        case 5: // Ready for Pickup
          return (
            timeline.READY_FOR_PICKUP === true ||
            timeline.READY_FOR_PICKUP_SELLER === true ||
            timeline.READY_FOR_PICKUP_BUYER === true ||
            timeline.READY_FOR_PICKUP_PPD === true
          );
        case 6: // In Transport
          return transxProgress.useTransxProgress
            ? transxProgress.hasStarted
            : timeline.IN_TRANSIT === true;
        case 7: // Delivered
          return transxProgress.useTransxProgress
            ? transxProgress.fullyDelivered
            : timeline.DELIVERED === true;
        default:
          return false;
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
    if (hasTimeline) {
      if (transxProgress.useTransxProgress) {
        const totalSteps = allSteps.length - 1;
        const baseProcessing = 4 / totalSteps;
        const baseReady = 5 / totalSteps;
        const baseInTransit = 6 / totalSteps;

        if (activeStepIndex >= 6) {
          const progressRatio =
            baseInTransit +
            transxProgress.progressToDelivered * (1 / totalSteps);
          return `${Math.min(progressRatio * 100, 100)}%`;
        }

        if (activeStepIndex >= 5) {
          const progressRatio =
            baseReady + transxProgress.progressToInTransit * (1 / totalSteps);
          return `${Math.min(progressRatio * 100, 100)}%`;
        }

        if (activeStepIndex >= 4) {
          const progressRatio =
            baseProcessing + transxProgress.progressToReady * (1 / totalSteps);
          return `${Math.min(progressRatio * 100, 100)}%`;
        }
      }

      // Find the highest completed step index
      let highestCompletedIndex = -1;

      if (timeline.ACCEPTED === true) highestCompletedIndex = 0;
      if (timeline.PAYMENT_INITIATED === true) highestCompletedIndex = 1;
      if (timeline.PAYMENT_PROCESSING === true) highestCompletedIndex = 2; // Payment Verified
      if (timeline.ON_HOLD === true) highestCompletedIndex = 3; // Process (On Hold)
      if (timeline.PROCESSING === true) highestCompletedIndex = 4;
      if (
        timeline.READY_FOR_PICKUP === true ||
        timeline.READY_FOR_PICKUP_SELLER === true ||
        timeline.READY_FOR_PICKUP_BUYER === true ||
        timeline.READY_FOR_PICKUP_PPD === true
      )
        highestCompletedIndex = 5;
      if (timeline.IN_TRANSIT === true) highestCompletedIndex = 6;
      if (timeline.DELIVERED === true) highestCompletedIndex = 7;

      if (highestCompletedIndex < 0) return '0px';
      if (highestCompletedIndex === 0) {
        return `${(1 / (allSteps.length - 1)) * 100}%`;
      }
      const progress =
        ((highestCompletedIndex + 0.5) / (allSteps.length - 1)) * 100;
      return `${Math.min(progress, 100)}%`;
    }

    // Fallback to status-based calculation
    if (activeStepIndex === 0) {
      return '0px';
    }

    // Special case: when active step is "In Transport" (index 6) or later,
    // progress extends only to "Ready for Pickup" (index 5)
    const progressStep = activeStepIndex >= 6 ? 5 : activeStepIndex;
    // Calculate the distance from the start (center of first marker) to the center of the progress step
    // The line container spans from first marker center to last marker center
    // With 8 steps (indices 0-7), we have 7 gaps between marker centers
    // To reach center of step at index N, we need: N / 7 of the container width
    const totalSteps = allSteps.length;
    const progressRatio = progressStep / (totalSteps - 1);

    // Width is simply a percentage of the line container (which is already constrained to marker centers)
    return `${progressRatio * 100}%`;
  };

  // Show the diagonal cutoff line when progress reaches "Ready for Pickup" (index 5) or beyond
  const showCutoffLine = activeStepIndex >= 5;

  const getStepLabel = (step: string, index: number): string => {
    if (!transxProgress.useTransxProgress) return step;
    const showProgressCount = transxProgress.total > 1;

    if (index === 5) {
      return showProgressCount
        ? `(${transxProgress.readyTotal}/${transxProgress.total}) Ready for Pickup`
        : 'Ready for Pickup';
    }

    if (index === 6) {
      return showProgressCount
        ? `(${transxProgress.inTransitTotal}/${transxProgress.total}) In Transport`
        : 'In Transport';
    }

    if (index === 7) {
      return showProgressCount
        ? `(${transxProgress.delivered}/${transxProgress.total}) Delivered`
        : 'Delivered';
    }

    return step;
  };
  return (
    <div
      className={`${styles.progressTracker} ${styles.sellerProgressTracker} ${className}`}
    >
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
          {allSteps.map((step, index) => {
            const completed = isStepCompleted(index);
            const active = isStepActive(index);
            // Special handling: "In Transport" (index 6) and later steps show as inactive even when active
            // Progress line stops at "Ready for Pickup" (index 5)
            const shouldShowAsActive =
              completed ||
              (active &&
                (transxProgress.useTransxProgress ? index <= 6 : index <= 5));

            return (
              <div key={step} className={styles.stepperStep}>
                <div
                  data-marker="true"
                  className={`${styles.stepMarker} ${
                    shouldShowAsActive
                      ? styles.stepMarkerActive
                      : styles.stepMarkerInactive
                  }`}
                ></div>
                <span
                  className={`${styles.stepLabel} ${
                    shouldShowAsActive
                      ? styles.stepLabelActive
                      : styles.stepLabelInactive
                  }`}
                >
                  {getStepLabel(step, index)}
                </span>
              </div>
            );
          })}
        </div>
        {/* Base line and progress fill overlay */}
        <div className={styles.stepperLine} style={lineStyle}>
          <div
            className={styles.stepperLineFill}
            style={{
              width: calculateProgressWidth(),
            }}
          >
            {showCutoffLine && <div className={styles.cutoffLine}></div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderStatusStepper;
