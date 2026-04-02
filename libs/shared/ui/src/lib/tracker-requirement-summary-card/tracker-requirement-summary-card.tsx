'use client';

import React from 'react';
import { ContentCard } from '../content-card';
import styles from './tracker-requirement-summary-card.module.css';

type DisplayValue = string | number | null | undefined;

export interface TrackerRequirementSummaryCardProps {
  trackerRequired?: DisplayValue;
  trackerCost?: DisplayValue;
  className?: string;
  title?: React.ReactNode;
  trackerRequiredLabel?: string;
  trackerCostLabel?: string;
  currencySymbol?: string;
}

const formatTextValue = (value: DisplayValue) => {
  if (value === null || value === undefined || value === '') {
    return '0';
  }

  return String(value);
};

const formatCurrencyValue = (
  value: DisplayValue,
  currencySymbol: string
) => {
  if (value === null || value === undefined || value === '') {
    return `${currencySymbol}0`;
  }

  const numericValue =
    typeof value === 'number' ? value : Number(String(value).trim());

  if (Number.isFinite(numericValue)) {
    return `${currencySymbol}${numericValue.toFixed(2)}`;
  }

  return `${currencySymbol}${String(value)}`;
};

export const TrackerRequirementSummaryCard: React.FC<
  TrackerRequirementSummaryCardProps
> = ({
  trackerRequired,
  trackerCost,
  className,
  title = 'Tracker Requirement',
  trackerRequiredLabel = 'Trackers Required Per box',
  trackerCostLabel = 'Total Cost',
  currencySymbol = '$',
}) => {
  return (
    <ContentCard title={title} className={className}>
      <div className={styles.summaryPanel}>
        <div className={styles.summaryRow}>
          <span className={styles.label}>{trackerRequiredLabel}</span>
          <span className={styles.value}>
            {formatTextValue(trackerRequired)}
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span className={styles.label}>{trackerCostLabel}</span>
          <span className={styles.value}>
            {formatCurrencyValue(trackerCost, currencySymbol)}
          </span>
        </div>
      </div>
    </ContentCard>
  );
};
