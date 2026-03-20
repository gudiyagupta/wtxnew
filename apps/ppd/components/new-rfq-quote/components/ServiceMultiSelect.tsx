'use client';

import React from 'react';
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
    </div>
  );
};

export default ServiceMultiSelect;
