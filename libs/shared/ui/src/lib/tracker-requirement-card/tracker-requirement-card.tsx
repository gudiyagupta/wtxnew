'use client';

import React, { useRef, useEffect } from 'react';
import { ContentCard } from '../content-card';
import styles from './tracker-requirement-card.module.css';

export interface TrackerRequirementCardProps {
  requiredTrackersOn?: 'per_box' | 'per_pallet';
  onRequiredTrackersOnChange?: (value: 'per_box' | 'per_pallet') => void;
  totalTrackersRequired?: string;
  onTotalTrackersRequiredChange?: (value: string) => void;
  totalTrackersRequiredReadOnly?: boolean;
  trackerCost?: string;
  integrityTrackerRequired?: boolean;
  integrityTrackerMessage?: string;
  inventoryCount?: number;
  onPurchaseTracker?: () => void;
  trackerDetailsError?: string;
  tooltipContent?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onGetTotalCost?: (trackerRequired: number) => Promise<void>;
}

export const TrackerRequirementCard: React.FC<TrackerRequirementCardProps> = ({
  requiredTrackersOn = 'per_box',
  onRequiredTrackersOnChange,
  totalTrackersRequired = '',
  onTotalTrackersRequiredChange,
  totalTrackersRequiredReadOnly = false,
  trackerCost = '0.00',
  integrityTrackerRequired = true,
  integrityTrackerMessage,
  inventoryCount,
  onPurchaseTracker,
  trackerDetailsError,
  tooltipContent,
  className = '',
  disabled = false,
  onGetTotalCost,
}) => {
  // Track the last value that was used for API call to prevent duplicate calls
  const lastCalledValueRef = useRef<number | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Keep the latest onGetTotalCost in a ref so the debounce effect does not
  // depend on its identity. Consumers usually pass an inline (non-memoized)
  // callback whose reference changes on every render; if it were an effect
  // dependency, each parent re-render would clear the pending debounce timer
  // and start a new one, so the API call would never fire and Cost would stay
  // at $0.00.
  const onGetTotalCostRef = useRef(onGetTotalCost);
  useEffect(() => {
    onGetTotalCostRef.current = onGetTotalCost;
  }, [onGetTotalCost]);

  useEffect(() => {
    // Clear any existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Only call API if we have a valid value and it's different from the last called value
    if (onGetTotalCostRef.current && totalTrackersRequired && parseFloat(totalTrackersRequired) > 0) {
      const trackerRequired = parseFloat(totalTrackersRequired);
      if (!isNaN(trackerRequired) && trackerRequired !== lastCalledValueRef.current) {
        // Debounce the API call by 500ms
        debounceTimerRef.current = setTimeout(() => {
          const getTotalCost = onGetTotalCostRef.current;
          // Only call if value hasn't changed during debounce period
          if (getTotalCost && trackerRequired === parseFloat(totalTrackersRequired || '0')) {
            lastCalledValueRef.current = trackerRequired;
            getTotalCost(trackerRequired).catch((error) => {
              console.error('Error fetching tracker cost:', error);
              // Reset last called value on error so it can be retried
              lastCalledValueRef.current = null;
            });
          }
        }, 500);
      }
    } else if (!totalTrackersRequired || parseFloat(totalTrackersRequired) <= 0) {
      // Reset last called value when field is cleared
      lastCalledValueRef.current = null;
    }

    // Cleanup function to clear timer on unmount or value change
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [totalTrackersRequired]);

  return (
    <ContentCard
      title={
        <>
          Tracker Requirement
          {tooltipContent && <span style={{ marginLeft: '8px' }}>{tooltipContent}</span>}
        </>
      }
      className={className}
    >
      {!integrityTrackerRequired && (
        <div className={styles.integrityWarning}>
          {integrityTrackerMessage || "Buyer has set Integrity Tracker as 'No'. If you add trackers, you will be responsible for the charges."}
        </div>
      )}

      {/* Tracker fields - simplified layout matching image */}
      <div className={styles.fieldsRow}>
        {/* Required Trackers On - Field with integrated label */}
        <div className={styles.fieldWithLabel}>
          <span className={styles.integratedLabel}>Required Trackers on</span>
          <select
            className={styles.selectField}
            disabled={disabled}
            value={requiredTrackersOn}
            onChange={(e) => onRequiredTrackersOnChange?.(e.target.value as 'per_box' | 'per_pallet')}
          >
            <option value="per_box">Per Unit</option>
          </select>
        </div>

        {/* Combined field for Total Number and Cost - Single row with 4 cells */}
        <div className={styles.combinedField}>
          <div className={styles.cellRow}>
            <div className={styles.cellLabel}>Total Number of Tracker Required</div>
            <div className={styles.cellValue}>
              <input
                type="number"
                className={styles.inputField}
                placeholder=""
                value={totalTrackersRequired}
                onChange={(e) => {
                  if (!totalTrackersRequiredReadOnly && e.target.value.length <= 10) {
                    onTotalTrackersRequiredChange?.(e.target.value);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === '.' || event.key === '-') {
                    event.preventDefault();
                  }
                }}
                onWheel={(e) => e.currentTarget.blur()}
                disabled={disabled || totalTrackersRequiredReadOnly}
                readOnly={totalTrackersRequiredReadOnly}
                min={1}
                step={1}
              />
            </div>
            <div className={styles.cellLabel}>Cost</div>
            <div className={styles.cellValue}>
              ${' '}
              {trackerCost
                ? parseFloat(trackerCost).toFixed(2)
                : '0.00'}
            </div>
          </div>
        </div>
      </div>

      {/* Inventory banner - show only when inventoryCount is exactly 0 */}
      {inventoryCount === 0 && (
        <div className={styles.inventoryBanner}>
          <span>{inventoryCount} Trackers available in your inventory</span>
          {onPurchaseTracker && (
            <button
              type="button"
              onClick={onPurchaseTracker}
              disabled={disabled}
              className={styles.purchaseButton}
            >
              Purchase Tracker
            </button>
          )}
        </div>
      )}

      {trackerDetailsError && (
        <p className={styles.errorMessage}>{trackerDetailsError}</p>
      )}
    </ContentCard>
  );
};

