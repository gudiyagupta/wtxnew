import React from 'react';
import styles from './SegmentedTabs.module.css';

export interface TabOption {
  label: string;
  value: string;
}

interface SegmentedTabsProps {
  options: TabOption[];
  activeValue: string;
  onChange: (value: string) => void;
  className?: string;
}

export const SegmentedTabs: React.FC<SegmentedTabsProps> = ({
  options,
  activeValue,
  onChange,
  className = '',
}) => {
  return (
    <div className={`${styles.tabContainer} ${className}`}>
      {options.map((option, index) => {
        const isActive = activeValue === option.value;
        const isFirst = index === 0;
        const isLast = index === options.length - 1;
        
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`${styles.tabButton} ${
              isActive ? styles.tabButtonActive : styles.tabButtonInactive
            }`}
            aria-selected={isActive}
            role="tab"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

