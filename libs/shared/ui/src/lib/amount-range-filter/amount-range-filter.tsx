'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { IoChevronDownOutline, IoCloseOutline } from 'react-icons/io5';
import styles from './amount-range-filter.module.css';

export interface AmountRangeFilterProps {
  label?: string;
  minValue?: string;
  maxValue?: string;
  minPlaceholder?: string;
  maxPlaceholder?: string;
  disabled?: boolean;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}

const sanitizeAmount = (value: string) => value.replace(/\D/g, '');

export const AmountRangeFilter = ({
  label = 'Overall Expected Amount',
  minValue = '',
  maxValue = '',
  minPlaceholder = '0',
  maxPlaceholder = '100000',
  disabled = false,
  onMinChange,
  onMaxChange,
}: AmountRangeFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const hasActiveValues = Boolean(minValue || maxValue);

  const triggerText = useMemo(() => {
    if (!hasActiveValues) {
      return label;
    }

    const minLabel = minValue || '0';
    const maxLabel = maxValue || 'Any';
    return `${minLabel} - ${maxLabel}`;
  }, [hasActiveValues, label, maxValue, minValue]);

  return (
    <div ref={containerRef} className={styles.container}>
      <div
        className={[
          styles.trigger,
          isOpen ? styles.triggerOpen : '',
          hasActiveValues ? styles.triggerActive : '',
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={() => {
          if (!disabled) {
            setIsOpen((prevState) => !prevState);
          }
        }}
        onKeyDown={(event) => {
          if (disabled) {
            return;
          }

          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsOpen((prevState) => !prevState);
          }
        }}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-disabled={disabled}
        role="button"
        tabIndex={disabled ? -1 : 0}
      >
        <span
          className={[
            styles.triggerText,
            !hasActiveValues ? styles.triggerTextMuted : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {triggerText}
        </span>
        {hasActiveValues && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={(event) => {
              event.stopPropagation();
              setIsOpen(false);
              onMinChange('');
              onMaxChange('');
            }}
            aria-label="Clear amount range filter"
          >
            <IoCloseOutline className={styles.clearIcon} aria-hidden="true" />
          </button>
        )}
        <IoChevronDownOutline className={styles.caret} aria-hidden="true" />
      </div>

      {isOpen && (
        <div className={styles.panel} role="dialog" aria-label={label}>
          <div className={styles.fieldGrid}>
            <label className={styles.field}>
              <span className={styles.label}>Min</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                className={styles.input}
                placeholder={minPlaceholder}
                value={minValue}
                onChange={(event) => onMinChange(sanitizeAmount(event.target.value))}
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Max</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                className={styles.input}
                placeholder={maxPlaceholder}
                value={maxValue}
                onChange={(event) => onMaxChange(sanitizeAmount(event.target.value))}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmountRangeFilter;
