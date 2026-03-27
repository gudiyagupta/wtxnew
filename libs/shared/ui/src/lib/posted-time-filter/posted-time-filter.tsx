'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  IoCalendarOutline,
  IoChevronDownOutline,
  IoCloseOutline,
} from 'react-icons/io5';
import styles from './posted-time-filter.module.css';

export type PostedTimePreset = 'all' | 'today' | 'this_week' | 'this_month' | 'custom';

export interface PostedTimeRange {
  startDate: Date | null;
  endDate: Date | null;
}

export interface PostedTimeFilterProps {
  label?: string;
  value?: PostedTimePreset;
  customRange?: PostedTimeRange;
  disabled?: boolean;
  onChange: (preset: PostedTimePreset, range?: PostedTimeRange) => void;
}

const toDateOnly = (date: Date | null): Date | null => {
  if (!date) {
    return null;
  }

  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

const normalizeRange = (
  range: PostedTimeRange = { startDate: null, endDate: null }
): PostedTimeRange => ({
  startDate: toDateOnly(range.startDate),
  endDate: toDateOnly(range.endDate),
});

const getTodayRange = (): PostedTimeRange => {
  const today = new Date();
  const startDate = toDateOnly(today);
  const endDate = toDateOnly(today);

  return { startDate, endDate };
};

const getThisWeekRange = (): PostedTimeRange => {
  const today = new Date();
  const day = today.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  startDate.setDate(today.getDate() + diffToMonday);

  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);

  return normalizeRange({ startDate, endDate });
};

const getThisMonthRange = (): PostedTimeRange => {
  const now = new Date();

  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return normalizeRange({ startDate, endDate });
};

const formatRangeLabel = (date: Date) =>
  date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

export const PostedTimeFilter = ({
  label = 'Posted Time',
  value = 'all',
  customRange = { startDate: null, endDate: null },
  disabled = false,
  onChange,
}: PostedTimeFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localRange, setLocalRange] = useState<PostedTimeRange>(
    normalizeRange(customRange)
  );
  const [openPicker, setOpenPicker] = useState<'start' | 'end' | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalRange(normalizeRange(customRange));
  }, [customRange]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;

      if (
        target?.closest('.react-datepicker-popper') ||
        target?.closest('.react-datepicker__portal')
      ) {
        return;
      }

      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setOpenPicker(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const triggerText = useMemo(() => {
    if (value === 'today') return 'Today';
    if (value === 'this_week') return 'This week';
    if (value === 'this_month') return 'This month';
    if (value === 'custom' && localRange.startDate && localRange.endDate) {
      return `${formatRangeLabel(localRange.startDate)} - ${formatRangeLabel(
        localRange.endDate
      )}`;
    }
    return label;
  }, [label, localRange.endDate, localRange.startDate, value]);

  const handlePresetSelect = (preset: PostedTimePreset) => {
    if (preset === 'today') {
      const range = getTodayRange();
      setLocalRange(range);
      onChange('today', range);
      setIsOpen(false);
      return;
    }

    if (preset === 'this_week') {
      const range = getThisWeekRange();
      setLocalRange(range);
      onChange('this_week', range);
      setIsOpen(false);
      return;
    }

    if (preset === 'this_month') {
      const range = getThisMonthRange();
      setLocalRange(range);
      onChange('this_month', range);
      setIsOpen(false);
      return;
    }

    setOpenPicker('start');
    onChange('custom', normalizeRange(localRange));
  };

  const isApplyDisabled =
    !localRange.startDate ||
    !localRange.endDate ||
    localRange.startDate > localRange.endDate;

  return (
    <div ref={containerRef} className={styles.container}>
      <div
        className={[
          styles.trigger,
          isOpen ? styles.triggerOpen : '',
          value !== 'all' ? styles.triggerActive : '',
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
        <span className={styles.triggerText}>{triggerText}</span>
        {value !== 'all' && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={(event) => {
              event.stopPropagation();
              setLocalRange({ startDate: null, endDate: null });
              setOpenPicker(null);
              setIsOpen(false);
              onChange('all', { startDate: null, endDate: null });
            }}
            aria-label="Clear posted time filter"
          >
            <IoCloseOutline className={styles.clearIcon} aria-hidden="true" />
          </button>
        )}
        <IoChevronDownOutline className={styles.caret} aria-hidden="true" />
      </div>

      {isOpen && (
        <div className={styles.panel} role="dialog" aria-label={label}>
          <div className={styles.options}>
            <label className={styles.option}>
              <input
                type="radio"
                name="posted-time-filter"
                checked={value === 'today'}
                onChange={() => handlePresetSelect('today')}
              />
              <span className={styles.optionText}>Today</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name="posted-time-filter"
                checked={value === 'this_week'}
                onChange={() => handlePresetSelect('this_week')}
              />
              <span className={styles.optionText}>This week</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name="posted-time-filter"
                checked={value === 'this_month'}
                onChange={() => handlePresetSelect('this_month')}
              />
              <span className={styles.optionText}>This month</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name="posted-time-filter"
                checked={value === 'custom'}
                onChange={() => handlePresetSelect('custom')}
              />
              <span className={styles.optionText}>
                Custom Date
                <IoCalendarOutline className={styles.calendarIcon} aria-hidden="true" />
              </span>
            </label>
          </div>

          {value === 'custom' && (
            <div className={styles.customRange}>
              <div className={styles.dateInput}>
                <DatePicker
                  selected={localRange.startDate}
                  onChange={(date) => {
                    const nextStartDate = toDateOnly(date);
                    const nextRange = {
                      startDate: nextStartDate,
                      endDate:
                        localRange.endDate &&
                        nextStartDate &&
                        localRange.endDate < nextStartDate
                          ? null
                          : localRange.endDate,
                    };
                    setLocalRange(nextRange);
                    setOpenPicker(nextStartDate ? 'end' : null);
                  }}
                  onInputClick={() => setOpenPicker('start')}
                  onClickOutside={() => setOpenPicker(null)}
                  open={openPicker === 'start'}
                  shouldCloseOnSelect
                  placeholderText="From"
                  maxDate={localRange.endDate ?? new Date()}
                />
              </div>

              <div className={styles.dateInput}>
                <DatePicker
                  selected={localRange.endDate}
                  onChange={(date) => {
                    setLocalRange((prevRange) => ({
                      ...prevRange,
                      endDate: toDateOnly(date),
                    }));
                    setOpenPicker(null);
                  }}
                  onInputClick={() => setOpenPicker('end')}
                  onClickOutside={() => setOpenPicker(null)}
                  open={openPicker === 'end'}
                  shouldCloseOnSelect
                  placeholderText="To"
                  minDate={localRange.startDate ?? undefined}
                  maxDate={new Date()}
                />
              </div>

              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.applyButton}
                  disabled={isApplyDisabled}
                  onClick={() => {
                    if (isApplyDisabled) {
                      return;
                    }

                    onChange('custom', normalizeRange(localRange));
                    setIsOpen(false);
                    setOpenPicker(null);
                  }}
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PostedTimeFilter;
