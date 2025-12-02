'use client';

import React from 'react';
import rfqStyles from 'apps/buyer/components/rfq-components/new-rfq.module.css';
import styles from '../page.module.css';

interface StatusProgressBarProps {
  currentStep?: string;
}

// Communication Stage steps
const communicationSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
];

// Delivery Stage steps
const deliverySteps = [
  'On Hold',
  'Processing',
  'Ready for Pickup',
  'In Transit',
  'Delivered',
];

// All steps combined for progress calculation
const allSteps = [...communicationSteps, ...deliverySteps];
const COMMUNICATION_STAGE_COUNT = communicationSteps.length;

export default function StatusProgressBar({ currentStep = 'On Hold' }: StatusProgressBarProps) {
  // Find current step index
  const currentStepIndex = allSteps.findIndex(
    step => step.toLowerCase() === currentStep.toLowerCase()
  );
  
  // Communication stage: all steps completed
  const isCommunicationStepCompleted = (index: number) => index < communicationSteps.length;
  
  // Delivery stage: only "On Hold" (index 0 in delivery steps, which is index 3 in allSteps) is completed
  const isDeliveryStepCompleted = (index: number) => {
    const deliveryIndex = index - COMMUNICATION_STAGE_COUNT;
    return deliveryIndex === 0; // Only "On Hold" is completed
  };
  
  const isStepCompleted = (index: number) => {
    if (index < COMMUNICATION_STAGE_COUNT) {
      return isCommunicationStepCompleted(index);
    } else {
      return isDeliveryStepCompleted(index);
    }
  };
  
  const isStepActive = (index: number) => {
    return index === currentStepIndex;
  };

  // Calculate progress fill width
  const calculateProgressWidth = () => {
    // Communication stage is fully completed (3 steps)
    // Delivery stage: only "On Hold" is completed (1 step out of 5)
    const completedSteps = COMMUNICATION_STAGE_COUNT + 1; // 3 communication + 1 delivery
    const totalSteps = allSteps.length;
    // Fill up to the last completed step
    const progress = (completedSteps / totalSteps) * 100;
    return `${Math.min(progress, 100)}%`;
  };

  return (
    <div className={`${rfqStyles.progressTracker} ${styles.statusProgressWrapper}`}>
      <div className={rfqStyles.stageLabelsContainer}>
        <div className={rfqStyles.stageLabelWrapper} style={{ flex: COMMUNICATION_STAGE_COUNT }}>
          <div className={rfqStyles.stageLabel}>Communication Stage</div>
        </div>
        <div className={rfqStyles.stageLabelWrapper} style={{ flex: deliverySteps.length }}>
          <div className={rfqStyles.stageLabel}>Delivery Stage</div>
        </div>
      </div>
      <div className={rfqStyles.stepperContainer}>
        <div className={rfqStyles.stepperLine}>
          <div 
            className={rfqStyles.stepperLineFill}
            style={{ 
              width: calculateProgressWidth()
            }}
          ></div>
        </div>
        <div className={rfqStyles.stepperSteps}>
          {allSteps.map((step, index) => {
            const completed = isStepCompleted(index);
            const active = isStepActive(index);
            
            return (
              <div key={step} className={rfqStyles.stepperStep}>
                <div 
                  className={`${rfqStyles.stepMarker} ${
                    completed || active ? rfqStyles.stepMarkerActive : rfqStyles.stepMarkerInactive
                  }`}
                ></div>
                <span 
                  className={`${rfqStyles.stepLabel} ${
                    completed || active ? rfqStyles.stepLabelActive : rfqStyles.stepLabelInactive
                  }`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

