'use client';

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { toast } from 'react-hot-toast';
import moment from 'moment';
import { ThisMonthDate,isoDateToday,ThisWeekDate } from '../number-converter/utils';
import styles from './filter-toolbar.module.css';

export type DatePresetKey = 'all' | 'today' | 'this_week' | 'this_month' | 'custom';
export type SortKey = 'Sort By' | 'desc' | 'asc';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  sortValue: SortKey;
  onSortChange: (value: SortKey) => void;
  sortOptions: FilterOption[];
  statusValue: string;
  placeholder?: string;
  onStatusChange: (value: string) => void;
  statusOptions: FilterOption[];
  amountValue: string;
  onAmountChange: (value: string) => void;
  amountOptions: FilterOption[];
  ratingValue: string;
  onRatingChange: (value: string) => void;
  ratingOptions: FilterOption[];
  postedOnValue?: DatePresetKey;
  onPostedOnChange?: (preset: DatePresetKey, customRange?: { startDate: Date | null; endDate: Date | null }) => void;
  updateTimeValue?: DatePresetKey;
  onUpdateTimeChange?: (preset: DatePresetKey, customRange?: { startDate: Date | null; endDate: Date | null }) => void;
  customPostedOnRange?: { startDate: Date | null; endDate: Date | null };
  customUpdateTimeRange?: { startDate: Date | null; endDate: Date | null };
  showPostedOnFilter?: boolean;
  showUpdateTimeFilter?: boolean;
  showStatusFilter?: boolean;
}

const datePresets = [
  { label: 'All', value: 'all' as DatePresetKey },
  { label: 'Today', value: 'today' as DatePresetKey, range: isoDateToday },
  { label: 'This Week', value: 'this_week' as DatePresetKey, range: ThisWeekDate },
  { label: 'This Month', value: 'this_month' as DatePresetKey, range: ThisMonthDate },
  { label: 'Custom', value: 'custom' as DatePresetKey },
];

const DEFAULT_DATE_RANGE = { startDate: null, endDate: null };

export const FilterToolbar = ({
  searchValue,
  placeholder,
  onSearchChange,
  sortValue,
  onSortChange,
  sortOptions,
  statusValue,
  onStatusChange,
  statusOptions,
  amountValue,
  onAmountChange,
  amountOptions,
  ratingValue,
  onRatingChange,
  ratingOptions,
  postedOnValue,
  onPostedOnChange,
  updateTimeValue,
  onUpdateTimeChange,
  customPostedOnRange,
  customUpdateTimeRange,
  showPostedOnFilter = true,
  showUpdateTimeFilter = true,
  showStatusFilter = true,
}: FilterToolbarProps) => {
  const postedOnRange = customPostedOnRange ?? DEFAULT_DATE_RANGE;
  const updateTimeRange = customUpdateTimeRange ?? DEFAULT_DATE_RANGE;

  const [isPostedDropdownOpen, setIsPostedDropdownOpen] = useState(false);
  const [isUpdateDropdownOpen, setIsUpdateDropdownOpen] = useState(false);
  const [localPostedRange, setLocalPostedRange] = useState(postedOnRange);
  const [localUpdateRange, setLocalUpdateRange] = useState(updateTimeRange);
  
  const postedDropdownRef = useRef<HTMLDivElement | null>(null);
  const updateDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalPostedRange(postedOnRange);
  }, [postedOnRange.startDate, postedOnRange.endDate]);

  useEffect(() => {
    setLocalUpdateRange(updateTimeRange);
  }, [updateTimeRange.startDate, updateTimeRange.endDate]);

  const handleDatePresetSelect = useCallback(
    (presetKey: DatePresetKey, isUpdate = false) => {
      if (presetKey === 'all') {
        if (isUpdate) {
          onUpdateTimeChange?.('all');
          setIsUpdateDropdownOpen(false);
        } else {
          onPostedOnChange?.('all');
          setIsPostedDropdownOpen(false);
        }
        return;
      }

      if (presetKey === 'custom') {
        // For custom, update the state but keep dropdown open to show date pickers
        if (isUpdate) {
          onUpdateTimeChange?.('custom', localUpdateRange);
          setIsUpdateDropdownOpen(true);
        } else {
          onPostedOnChange?.('custom', localPostedRange);
          setIsPostedDropdownOpen(true);
        }
        return;
      }

      // Handle preset dates (today, this_week, this_month)
      const preset = datePresets.find((option) => option.value === presetKey);
      if (preset?.range && typeof preset.range === 'object') {
        const customRange = {
          startDate: moment(preset.range.startDate).toDate(),
          endDate: moment(preset.range.endDate).toDate(),
        };
        if (isUpdate) {
          onUpdateTimeChange?.(presetKey, customRange);
          setLocalUpdateRange(customRange);
          setIsUpdateDropdownOpen(false);
        } else {
          onPostedOnChange?.(presetKey, customRange);
          setLocalPostedRange(customRange);
          setIsPostedDropdownOpen(false);
        }
      } else {
        // Fallback: if no range found, still update the state
        if (isUpdate) {
          onUpdateTimeChange?.(presetKey);
          setIsUpdateDropdownOpen(false);
        } else {
          onPostedOnChange?.(presetKey);
          setIsPostedDropdownOpen(false);
        }
      }
    },
    [onPostedOnChange, onUpdateTimeChange, localPostedRange, localUpdateRange],
  );

  const handleCustomDateChange = useCallback(
    (key: 'startDate' | 'endDate', date: Date | null, isUpdate = false) => {
      if (isUpdate) {
        setLocalUpdateRange((prevRange) => ({
          ...prevRange,
          [key]: date,
        }));
      } else {
        setLocalPostedRange((prevRange) => ({
          ...prevRange,
          [key]: date,
        }));
      }
    },
    [],
  );

  const handleApplyCustomDates = useCallback(
    (isUpdate = false) => {
      const range = isUpdate ? localUpdateRange : localPostedRange;
      if (!range.startDate || !range.endDate) {
        toast.error('Please select both start and end dates');
        return;
      }

      const start = moment(range.startDate).startOf('day');
      const end = moment(range.endDate).endOf('day');

      if (start.isAfter(end)) {
        toast.error('Start date is greater than End date');
        return;
      }

      if (isUpdate) {
        onUpdateTimeChange?.('custom', range);
        setIsUpdateDropdownOpen(false);
      } else {
        onPostedOnChange?.('custom', range);
        setIsPostedDropdownOpen(false);
      }
    },
    [localPostedRange, localUpdateRange, onPostedOnChange, onUpdateTimeChange],
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('.react-datepicker-popper') || target?.closest('.react-datepicker__portal')) {
        return;
      }

      if (
        isPostedDropdownOpen &&
        postedDropdownRef.current &&
        !postedDropdownRef.current.contains(event.target as Node)
      ) {
        setIsPostedDropdownOpen(false);
      }

      if (
        isUpdateDropdownOpen &&
        updateDropdownRef.current &&
        !updateDropdownRef.current.contains(event.target as Node)
      ) {
        setIsUpdateDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPostedDropdownOpen, isUpdateDropdownOpen]);

  const dateLabel = useMemo(() => {
    switch (postedOnValue) {
      case 'today':
        return 'Today';
      case 'this_week':
        return 'This Week';
      case 'this_month':
        return 'This Month';
      case 'custom':
        if (localPostedRange.startDate && localPostedRange.endDate) {
          return `${moment(localPostedRange.startDate).format('MMM D')} - ${moment(
            localPostedRange.endDate,
          ).format('MMM D')}`;
        }
        return 'Custom Range';
      default:
        return 'Posted On';
    }
  }, [localPostedRange.endDate, localPostedRange.startDate, postedOnValue]);

  const updateDateLabel = useMemo(() => {
    switch (updateTimeValue) {
      case 'today':
        return 'Today';
      case 'this_week':
        return 'This Week';
      case 'this_month':
        return 'This Month';
      case 'custom':
        if (localUpdateRange.startDate && localUpdateRange.endDate) {
          return `${moment(localUpdateRange.startDate).format('MMM D')} - ${moment(
            localUpdateRange.endDate,
          ).format('MMM D')}`;
        }
        return 'Custom Range';
      default:
        return 'Update time';
    }
  }, [localUpdateRange.endDate, localUpdateRange.startDate, updateTimeValue]);

  const visibleFilterCount =
    2 + Number(showPostedOnFilter) + Number(showUpdateTimeFilter);
  const useSingleRowLayout = visibleFilterCount <= 2;

  return (
    <div
      className={[
        styles.toolbar,
        useSingleRowLayout ? styles.toolbarSingleRow : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className={[
          styles.searchField,
          useSingleRowLayout ? styles.searchFieldSingleRow : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <SearchIcon className={styles.searchIcon} />
        <input
          type="search"
          placeholder={placeholder || "Search by product name"}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      <div
        className={[
          styles.selectGroup,
          useSingleRowLayout ? styles.selectGroupSingleRow : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <label
          className={[
            styles.selectWrapper,
            useSingleRowLayout ? styles.selectWrapperSingleRow : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <select
            value={sortValue}
            onChange={(e) => onSortChange(e.target.value as SortKey)}
            className={styles.select}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {showPostedOnFilter && (
          <div
            ref={postedDropdownRef}
            className={[
              styles.selectWrapper,
              useSingleRowLayout ? styles.selectWrapperSingleRow : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <button
              type="button"
              className={`${styles.select} ${styles.selectButton}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsPostedDropdownOpen(!isPostedDropdownOpen);
              }}
            >
              <span>{dateLabel}</span>
            </button>
            {isPostedDropdownOpen && (
              <div className={styles.dateDropdown} onClick={(e) => e.stopPropagation()}>
                {datePresets.map((preset) => (
                  <label 
                    key={preset.value} 
                    className={styles.radioOption}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (postedOnValue !== preset.value) {
                        handleDatePresetSelect(preset.value, false);
                      }
                    }}
                  >
                    <input
                      type="radio"
                      name="posted-on-filter"
                      checked={postedOnValue === preset.value}
                      onChange={(e) => {
                        e.stopPropagation();
                        if (postedOnValue !== preset.value) {
                          handleDatePresetSelect(preset.value, false);
                        }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    />
                    <span onClick={(e) => e.stopPropagation()}>{preset.label}</span>
                  </label>
                ))}
                {postedOnValue === 'custom' && (
                  <div 
                    className={styles.customDateRange}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DatePicker
                      selected={localPostedRange.startDate}
                      onChange={(date) => {
                        handleCustomDateChange('startDate', date, false);
                      }}
                      onClickOutside={(e) => e.stopPropagation()}
                      placeholderText="From"
                      maxDate={localPostedRange.endDate ?? new Date()}
                      className={styles.dateInput}
                    />
                    <DatePicker
                      selected={localPostedRange.endDate}
                      onChange={(date) => {
                        handleCustomDateChange('endDate', date, false);
                      }}
                      onClickOutside={(e) => e.stopPropagation()}
                      placeholderText="To"
                      minDate={localPostedRange.startDate ?? undefined}
                      maxDate={new Date()}
                      className={styles.dateInput}
                    />
                    <div className={styles.dateActions}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleApplyCustomDates(false);
                        }}
                        className={styles.applyButton}
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {showUpdateTimeFilter && (
          <div
            ref={updateDropdownRef}
            className={[
              styles.selectWrapper,
              useSingleRowLayout ? styles.selectWrapperSingleRow : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <button
              type="button"
              className={`${styles.select} ${styles.selectButton}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsUpdateDropdownOpen(!isUpdateDropdownOpen);
              }}
            >
              <span>{updateDateLabel}</span>
            </button>
            {isUpdateDropdownOpen && (
              <div className={styles.dateDropdown} onClick={(e) => e.stopPropagation()}>
                {datePresets.map((preset) => (
                  <label 
                    key={preset.value} 
                    className={styles.radioOption}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (updateTimeValue !== preset.value) {
                        handleDatePresetSelect(preset.value, true);
                      }
                    }}
                  >
                    <input
                      type="radio"
                      name="update-time-filter"
                      checked={updateTimeValue === preset.value}
                      onChange={(e) => {
                        e.stopPropagation();
                        if (updateTimeValue !== preset.value) {
                          handleDatePresetSelect(preset.value, true);
                        }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    />
                    <span onClick={(e) => e.stopPropagation()}>{preset.label}</span>
                  </label>
                ))}
                {updateTimeValue === 'custom' && (
                  <div 
                    className={styles.customDateRange}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DatePicker
                      selected={localUpdateRange.startDate}
                      onChange={(date) => {
                        handleCustomDateChange('startDate', date, true);
                      }}
                      onClickOutside={(e) => e.stopPropagation()}
                      placeholderText="From"
                      maxDate={localUpdateRange.endDate ?? new Date()}
                      className={styles.dateInput}
                    />
                    <DatePicker
                      selected={localUpdateRange.endDate}
                      onChange={(date) => {
                        handleCustomDateChange('endDate', date, true);
                      }}
                      onClickOutside={(e) => e.stopPropagation()}
                      placeholderText="To"
                      minDate={localUpdateRange.startDate ?? undefined}
                      maxDate={new Date()}
                      className={styles.dateInput}
                    />
                    <div className={styles.dateActions}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleApplyCustomDates(true);
                        }}
                        className={styles.applyButton}
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
{/* 
        <label className={styles.selectWrapper}>
          <select
            value={amountValue}
            onChange={(e) => onAmountChange(e.target.value)}
            className={styles.select}
          >
            {amountOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label> */}

        {/* <label className={styles.selectWrapper}>
          <select
            value={ratingValue}
            onChange={(e) => onRatingChange(e.target.value)}
            className={styles.select}
          >
            {ratingOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label> */}

        {/* showStatusFilter */}
        {showStatusFilter && (
          <label
            className={[
              styles.selectWrapper,
              useSingleRowLayout ? styles.selectWrapperSingleRow : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <select
              value={statusValue}
              onChange={(e) => onStatusChange(e.target.value)}
              className={styles.select}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
};

const SearchIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="7" />
    <line x1="20" y1="20" x2="16.65" y2="16.65" />
  </svg>
);

