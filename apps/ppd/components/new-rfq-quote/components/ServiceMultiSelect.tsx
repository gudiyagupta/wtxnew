'use client';

import React from 'react';
import Link from 'next/link';
import styles from './service-multi-select.module.css';

type ServiceOption = {
  id: string;
  title: string;
};

type ServiceMultiSelectProps = {
  options: ServiceOption[];
  selectedIds: string[];
  onSelect: (id: string) => void;
  maxSelected?: number;
  disabled?: boolean;
  placeholder?: string;
  errorMessage?: string;
};

const ServiceMultiSelect = ({
  options,
  selectedIds,
  onSelect,
  maxSelected = 3,
  disabled = false,
  placeholder = 'Select Service',
  errorMessage,
}: ServiceMultiSelectProps) => {
  return (
    <div className={styles.wrapper}>
      <select
        className={styles.select}
        value=""
        onChange={(event) => {
          const value = event.target.value;
          if (!value) return;
          onSelect(value);
        }}
        disabled={disabled}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id} disabled={selectedIds.includes(option.id)}>
            {option.title}
          </option>
        ))}
      </select>
      <div className={styles.helper}>
        Selected <span className={styles.count}>{selectedIds.length}</span> / {maxSelected}
      </div>
      {errorMessage ? <div className={styles.error}>{errorMessage}</div> : null}
      {options.length === 0 && (
        <div className={styles.emptyState}>
          <svg
            className={styles.emptyStateIcon}
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          </svg>
          <p className={styles.emptyStateText}>
            No PPD Services are created.{' '}
            <Link href="/app/services/create" className={styles.emptyStateLink}>
              Create New Service
            </Link>
          </p>
        </div>
      )}
    </div>
  );
};

export default ServiceMultiSelect;
