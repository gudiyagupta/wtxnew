'use client';

import React from 'react';
import { Check, Clock, CircleDot, Package, Truck, Banknote } from 'lucide-react';
import styles from './status-timeline.module.css';

interface TimelineStep {
  label: string;
  date?: string;
  completed: boolean;
  active: boolean;
  icon?: 'order' | 'payment' | 'shipped' | 'delivered' | 'completed';
}

interface StatusTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

const stepIcons = {
  order: Package,
  payment: Banknote,
  shipped: Truck,
  delivered: CircleDot,
  completed: Check,
};

export const StatusTimeline: React.FC<StatusTimelineProps> = ({
  steps,
  className = '',
}) => {
  return (
    <div className={`${styles.timelineContainer} ${className}`}>
      <div className={styles.timeline}>
        {steps.map((step, index) => {
          const IconComponent = step.icon ? stepIcons[step.icon] : null;
          return (
            <React.Fragment key={step.label}>
              <div className={styles.stepItem}>
                <div
                  className={`${styles.stepMarker} ${
                    step.completed
                      ? styles.completed
                      : step.active
                      ? styles.active
                      : styles.pending
                  }`}
                >
                  {step.completed ? (
                    IconComponent ? (
                      <IconComponent size={16} strokeWidth={2.5} />
                    ) : (
                      <Check size={14} strokeWidth={3} />
                    )
                  ) : step.active ? (
                    <div className={styles.clockIcon}>
                      {IconComponent ? (
                        <IconComponent size={16} strokeWidth={2.5} />
                      ) : (
                        <Clock size={14} strokeWidth={2} />
                      )}
                    </div>
                  ) : (
                    <span className={styles.emptyCircle} />
                  )}
                </div>
                <div className={styles.stepContent}>
                  <span
                    className={`${styles.stepLabel} ${
                      step.completed
                        ? styles.completed
                        : step.active
                        ? styles.active
                        : ''
                    }`}
                  >
                    {step.label}
                  </span>
                  {step.date && (
                    <span className={styles.stepDate}>{step.date}</span>
                  )}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`${styles.connector} ${
                    steps[index + 1].completed || steps[index + 1].active
                      ? styles.connectorActive
                      : ''
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTimeline;