'use client';

import React from 'react';
import { Check } from 'lucide-react';
import styles from './status-timeline.module.css';

interface TimelineStep {
  label: string;
  date?: string;
  completed: boolean;
  active: boolean;
}

interface StatusTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

export const StatusTimeline: React.FC<StatusTimelineProps> = ({
  steps,
  className = '',
}) => {
  return (
    <div className={`${styles.timelineContainer} ${className}`}>
      <div className={styles.timeline}>
        {steps.map((step, index) => (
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
                  <Check size={14} strokeWidth={3} />
                ) : step.active ? (
                  <div className={styles.clockIcon}>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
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
        ))}
      </div>
    </div>
  );
};

export default StatusTimeline;
