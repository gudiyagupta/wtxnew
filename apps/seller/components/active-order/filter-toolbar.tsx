'use client';

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { toast } from 'react-hot-toast';
import moment from 'moment';
import { ThisMonthDate, ThisWeekDate, isoDateToday } from 'apps/seller/components/number-converter/utils';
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
  showStatusFilter?: boolean;
  amountValue?: string;
  onAmountChange?: (value: string) => void;
  amountOptions?: FilterOption[];
  ratingValue?: string;
  onRatingChange?: (value: string) => void;
  ratingOptions?: FilterOption[];
  showPostedOn?: boolean;
  showUpdateTime?: boolean;
  postedOnValue?: DatePresetKey;
  onPostedOnChange?: (preset: DatePresetKey, customRange?: { startDate: Date | null; endDate: Date | null }) => void;
  updateTimeValue?: DatePresetKey;
  onUpdateTimeChange?: (preset: DatePresetKey, customRange?: { startDate: Date | null; endDate: Date | null }) => void;
  customPostedOnRange?: { startDate: Date | null; endDate: Date | null };
  customUpdateTimeRange?: { startDate: Date | null; endDate: Date | null };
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
  showPostedOn = false,
  showUpdateTime = false,
  showStatusFilter = true,
  postedOnValue,
  onPostedOnChange,
  updateTimeValue,
  onUpdateTimeChange,
  customPostedOnRange,
  customUpdateTimeRange,
}: FilterToolbarProps) => {
  const [isPostedDropdownOpen, setIsPostedDropdownOpen] = useState(false);
  const [isUpdateDropdownOpen, setIsUpdateDropdownOpen] = useState(false);
  const [localPostedRange, setLocalPostedRange] = useState(customPostedOnRange || DEFAULT_DATE_RANGE);
  const [localUpdateRange, setLocalUpdateRange] = useState(customUpdateTimeRange || DEFAULT_DATE_RANGE);
  
  const postedDropdownRef = useRef<HTMLDivElement | null>(null);
  const updateDropdownRef = useRef<HTMLDivElement | null>(null);

  const prevPostedRangeRef = useRef<{ startDate: Date | null; endDate: Date | null } | undefined>(customPostedOnRange);
  const prevUpdateRangeRef = useRef<{ startDate: Date | null; endDate: Date | null } | undefined>(customUpdateTimeRange);

  useEffect(() => {
    if (showPostedOn && customPostedOnRange && onPostedOnChange) {
      const prevRange = prevPostedRangeRef.current;
      const prevStartTime = prevRange?.startDate?.getTime() ?? null;
      const prevEndTime = prevRange?.endDate?.getTime() ?? null;
      const currentStartTime = customPostedOnRange.startDate?.getTime() ?? null;
      const currentEndTime = customPostedOnRange.endDate?.getTime() ?? null;
      
      if (prevStartTime !== currentStartTime || prevEndTime !== currentEndTime) {
        setLocalPostedRange(customPostedOnRange);
        prevPostedRangeRef.current = customPostedOnRange;
      }
    }
  }, [showPostedOn, customPostedOnRange?.startDate?.getTime(), customPostedOnRange?.endDate?.getTime(), onPostedOnChange]);

  useEffect(() => {
    if (showUpdateTime && customUpdateTimeRange && onUpdateTimeChange) {
      const prevRange = prevUpdateRangeRef.current;
      const prevStartTime = prevRange?.startDate?.getTime() ?? null;
      const prevEndTime = prevRange?.endDate?.getTime() ?? null;
      const currentStartTime = customUpdateTimeRange.startDate?.getTime() ?? null;
      const currentEndTime = customUpdateTimeRange.endDate?.getTime() ?? null;
      
      if (prevStartTime !== currentStartTime || prevEndTime !== currentEndTime) {
        setLocalUpdateRange(customUpdateTimeRange);
        prevUpdateRangeRef.current = customUpdateTimeRange;
      }
    }
  }, [showUpdateTime, customUpdateTimeRange?.startDate?.getTime(), customUpdateTimeRange?.endDate?.getTime(), onUpdateTimeChange]);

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
        if (isUpdate) {
          setIsUpdateDropdownOpen(true);
        } else {
          setIsPostedDropdownOpen(true);
        }
        return;
      }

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
      }
    },
    [onPostedOnChange, onUpdateTimeChange],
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

  return (
    <div className={styles.toolbar}>
      <div className={styles.filterRow}>
        <div className={styles.searchField}>
          <SearchIcon className={styles.searchIcon} />
          <input
            type="search"
            placeholder={placeholder || "Search by product name"}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <label
          className={styles.selectWrapper}
          style={!showStatusFilter ? { flex: '0 0 200px' } : undefined}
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

        {/* showStatusFilter */}
        {showStatusFilter && (
          <label className={styles.selectWrapper}>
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

