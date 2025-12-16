'use client';

import React, { useRef, useEffect, useState } from 'react';
import styles from './order-status-stepper.module.css';

// All steps in order based on the image
const allSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  'Process',
  'Processing',
  'Ready for Pickup',
  'In Transport',
  'Delivered',
];

// Communication Stage: first 3 steps (0-2): Accepted, Payment Initiated, Payment Verified
// Delivery Stage: remaining 5 steps (3-7): Process, Processing, Ready for Pickup, In Transport, Delivered
const COMMUNICATION_STAGE_COUNT = 2;

interface OrderStatusStepperProps {
  currentStatus?: string;
  className?: string;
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
    'PAYMENT_PROCESSING': 'Payment Verified',
    'PAYMENT_VERIFIED': 'Payment Verified',
    'ON_HOLD': 'Process',
    'PROCESS': 'Process',
    'PROCESSING': 'Processing',
    'READY_FOR_PICKUP': 'Ready for Pickup',
    'READY_FOR_PICKUP_SELLER': 'Ready for Pickup',
    'READY_FOR_PICKUP_BUYER': 'Ready for Pickup',
    'READY_FOR_PICKUP_PPD': 'Ready for Pickup',
    'IN_TRANSIT': 'In Transport',
    'IN_TRANSIT_PPD': 'In Transport',
    'DELIVERED': 'Delivered',
    'OPEN': 'Accepted',
    'PAYMENT_FAILED': 'Payment Initiated',
  };
  
  return statusMap[statusUpper] || 'Accepted';
};

export function OrderStatusStepper({
  currentStatus = 'Accepted',
  className = '',
}: OrderStatusStepperProps) {
  const stepperStepsRef = useRef<HTMLDivElement>(null);
  const stepperContainerRef = useRef<HTMLDivElement>(null);
  const [lineStyle, setLineStyle] = useState<{ left: string; width: string }>({
    left: '7px',
    width: 'calc(100% - 14px)',
  });

  // Map current status to step name
  const currentStepName = mapApiStatusToStep(currentStatus);
  
  // Find the index of the current step
  const currentStepIndex = allSteps.findIndex(step => step === currentStepName);
  const activeStepIndex = currentStepIndex >= 0 ? currentStepIndex : 0;

  // Calculate line position based on actual marker positions
  useEffect(() => {
    const calculateLinePosition = () => {
      if (!stepperStepsRef.current || !stepperContainerRef.current) return;

      const steps = stepperStepsRef.current.children;
      if (steps.length === 0) return;

      const firstStep = steps[0] as HTMLElement;
      const lastStep = steps[steps.length - 1] as HTMLElement;
      
      // Find markers using data attribute for reliable selection
      const firstMarker = firstStep.querySelector('[data-marker="true"]') as HTMLElement;
      const lastMarker = lastStep.querySelector('[data-marker="true"]') as HTMLElement;
      
      if (!firstMarker || !lastMarker) return;

      const firstMarkerRect = firstMarker.getBoundingClientRect();
      const lastMarkerRect = lastMarker.getBoundingClientRect();
      // Calculate relative to stepperContainer (where the line is positioned)
      const containerRect = stepperContainerRef.current.getBoundingClientRect();

      // Calculate center positions relative to stepperContainer
      const firstMarkerCenter = firstMarkerRect.left + firstMarkerRect.width / 2 - containerRect.left;
      const lastMarkerCenter = lastMarkerRect.left + lastMarkerRect.width / 2 - containerRect.left;
      const lineWidth = lastMarkerCenter - firstMarkerCenter;

      // Ensure line doesn't extend beyond marker centers
      setLineStyle({
        left: `${firstMarkerCenter}px`,
        width: `${lineWidth}px`,
      });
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
  
  // Determine if a step is completed or active
  const isStepCompleted = (index: number): boolean => {
    return index < activeStepIndex;
  };
  
  const isStepActive = (index: number): boolean => {
    return index === activeStepIndex;
  };
  
  // Calculate progress width - extends to center of active step
  // Based on images: when "Ready for Pickup" is active, line extends to its center
  // When "In Transport" is active, line extends to "Ready for Pickup" (special handling)
  // The line container spans from center of first marker to center of last marker
  // So width is simply a percentage of the container width
  const calculateProgressWidth = (): string => {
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
      <div ref={stepperContainerRef} className={styles.stepperContainer}>
        <div ref={stepperStepsRef} className={styles.stepperSteps}>
          {allSteps.map((step, index) => {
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
                  {step}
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

export default OrderStatusStepper;

