'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { IoCalendarOutline, IoChevronDownOutline } from 'react-icons/io5';
import styles from './dashboard-date-filter.module.css';

export type DashboardDateFilterPreset =
  | 'all'
  | 'day'
  | 'week'
  | 'month'
  | 'year'
  | 'custom';

export interface DashboardDateFilterCustomRange {
  startDate: Date | null;
  endDate: Date | null;
}

export interface DashboardDateFilterIsoRange {
  startDate: string | null;
  endDate: string | null;
}

export interface DashboardDateFilterProps {
  value?: DashboardDateFilterPreset;
  customRange?: DashboardDateFilterCustomRange;
  disabled?: boolean;
  onChange: (
    preset: DashboardDateFilterPreset,
    range: DashboardDateFilterIsoRange,
    customRange?: DashboardDateFilterCustomRange
  ) => void;
}

const EMPTY_RANGE: DashboardDateFilterCustomRange = {
  startDate: null,
  endDate: null,
};

const startOfDay = (date: Date) => {
  const nextDate = new Date(date);
  nextDate.setHours(0, 0, 0, 0);
  return nextDate;
};

const endOfDay = (date: Date) => {
  const nextDate = new Date(date);
  nextDate.setHours(23, 59, 59, 999);
  return nextDate;
};

const getDayRange = (): DashboardDateFilterCustomRange => {
  const today = new Date();
  return {
    startDate: startOfDay(today),
    endDate: endOfDay(today),
  };
};

const getWeekRange = (): DashboardDateFilterCustomRange => {
  const today = new Date();
  const day = today.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const startDate = new Date(today);
  startDate.setDate(today.getDate() + diffToMonday);

  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);

  return {
    startDate: startOfDay(startDate),
    endDate: endOfDay(endDate),
  };
};

const getMonthRange = (): DashboardDateFilterCustomRange => {
  const now = new Date();
  return {
    startDate: new Date(now.getFullYear(), now.getMonth(), 1),
    endDate: endOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
};

const getYearRange = (): DashboardDateFilterCustomRange => {
  const now = new Date();
  return {
    startDate: new Date(now.getFullYear(), 0, 1),
    endDate: endOfDay(new Date(now.getFullYear(), 11, 31)),
  };
};

const formatRangeLabel = (date: Date) =>
  date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

const toIsoRange = (
  range: DashboardDateFilterCustomRange
): DashboardDateFilterIsoRange => ({
  startDate: range.startDate ? startOfDay(range.startDate).toISOString() : null,
  endDate: range.endDate ? endOfDay(range.endDate).toISOString() : null,
});

// Maps a preset to the interval enum string expected by the dashboard APIs.
export const getDashboardDateInterval = (
  preset: DashboardDateFilterPreset
): string => {
  switch (preset) {
    case 'day':
      return 'DAY';
    case 'week':
      return 'WEEK';
    case 'month':
      return 'MONTH';
    case 'year':
      return 'YEAR';
    case 'custom':
      return 'CUSTOM';
    case 'all':
    default:
      return 'ALL_TIME';
  }
};

export const getDashboardDatePresetRange = (
  preset: DashboardDateFilterPreset,
  customRange: DashboardDateFilterCustomRange = EMPTY_RANGE
): DashboardDateFilterIsoRange => {
  if (preset === 'all') {
    return { startDate: null, endDate: null };
  }

  if (preset === 'day') {
    return toIsoRange(getDayRange());
  }

  if (preset === 'week') {
    return toIsoRange(getWeekRange());
  }

  if (preset === 'month') {
    return toIsoRange(getMonthRange());
  }

  if (preset === 'year') {
    return toIsoRange(getYearRange());
  }

  return toIsoRange(customRange);
};

const getPresetDateRange = (
  preset: DashboardDateFilterPreset
): DashboardDateFilterCustomRange => {
  if (preset === 'day') {
    return getDayRange();
  }

  if (preset === 'week') {
    return getWeekRange();
  }

  if (preset === 'month') {
    return getMonthRange();
  }

  if (preset === 'year') {
    return getYearRange();
  }

  return EMPTY_RANGE;
};

export const DashboardDateFilter = ({
  value = 'month',
  customRange = EMPTY_RANGE,
  disabled = false,
  onChange,
}: DashboardDateFilterProps) => {
  const radioName = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] =
    useState<DashboardDateFilterPreset>(value);
  const [localRange, setLocalRange] =
    useState<DashboardDateFilterCustomRange>(customRange);
  const [openPicker, setOpenPicker] = useState<'start' | 'end' | null>(null);

  useEffect(() => {
    setSelectedPreset(value);
  }, [value]);

  useEffect(() => {
    setLocalRange(customRange);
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
    if (selectedPreset === 'all') return 'All time';
    if (selectedPreset === 'day') return 'Daily';
    if (selectedPreset === 'week') return 'Weekly';
    if (selectedPreset === 'month') return 'Monthly';
    if (selectedPreset === 'year') return 'Yearly';
    if (localRange.startDate && localRange.endDate) {
      return `${formatRangeLabel(localRange.startDate)} - ${formatRangeLabel(
        localRange.endDate
      )}`;
    }
    return 'Custom';
  }, [localRange.endDate, localRange.startDate, selectedPreset]);

  const handlePresetSelect = (preset: DashboardDateFilterPreset) => {
    setSelectedPreset(preset);

    if (preset === 'custom') {
      setIsOpen(true);
      setOpenPicker('start');
      return;
    }

    const nextRange = getPresetDateRange(preset);
    setLocalRange(nextRange);
    setIsOpen(false);
    setOpenPicker(null);
    onChange(preset, getDashboardDatePresetRange(preset), nextRange);
  };

  const isApplyDisabled =
    !localRange.startDate ||
    !localRange.endDate ||
    localRange.startDate > localRange.endDate;

  return (
    <div ref={containerRef} className={styles.container}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => {
          if (!disabled) {
            setIsOpen((prevState) => !prevState);
          }
        }}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        disabled={disabled}
      >
        <span className={styles.triggerText}>{triggerText}</span>
        <IoChevronDownOutline className={styles.caret} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className={styles.panel} role="dialog" aria-label="Dashboard date filter">
          <div className={styles.options}>
            <label className={styles.option}>
              <input
                type="radio"
                name={radioName}
                checked={selectedPreset === 'all'}
                onChange={() => handlePresetSelect('all')}
              />
              <span className={styles.optionText}>All time</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name={radioName}
                checked={selectedPreset === 'day'}
                onChange={() => handlePresetSelect('day')}
              />
              <span className={styles.optionText}>Days</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name={radioName}
                checked={selectedPreset === 'week'}
                onChange={() => handlePresetSelect('week')}
              />
              <span className={styles.optionText}>Week</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name={radioName}
                checked={selectedPreset === 'month'}
                onChange={() => handlePresetSelect('month')}
              />
              <span className={styles.optionText}>Month</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name={radioName}
                checked={selectedPreset === 'year'}
                onChange={() => handlePresetSelect('year')}
              />
              <span className={styles.optionText}>Year</span>
            </label>

            <label className={styles.option}>
              <input
                type="radio"
                name={radioName}
                checked={selectedPreset === 'custom'}
                onChange={() => handlePresetSelect('custom')}
              />
              <span className={styles.optionText}>
                Custom
                <IoCalendarOutline className={styles.calendarIcon} aria-hidden="true" />
              </span>
            </label>
          </div>

          {selectedPreset === 'custom' && (
            <div className={styles.customRange}>
              <div className={styles.dateInput}>
                <DatePicker
                  selected={localRange.startDate}
                  onChange={(date) => {
                    const nextRange = {
                      startDate: date,
                      endDate:
                        localRange.endDate && date && localRange.endDate < date
                          ? null
                          : localRange.endDate,
                    };
                    setLocalRange(nextRange);
                    setOpenPicker(date ? 'end' : null);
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
                      endDate: date,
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

                    onChange(
                      'custom',
                      getDashboardDatePresetRange('custom', localRange),
                      localRange
                    );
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

export default DashboardDateFilter;
