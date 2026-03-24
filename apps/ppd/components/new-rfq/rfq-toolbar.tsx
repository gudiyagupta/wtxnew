import { ChangeEvent, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import { toast } from 'react-hot-toast';
import { ThisMonthDate, isoDateToday, ThisWeekDate } from '../number-converter/utils';
import { ActionButton, ButtonVariant } from './ui component/rfq-ui';

export interface FilterOption<T extends string> {
  label: string;
  value: T;
}

export interface ToolbarAction {
  label: string;
  onClick: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  disabled?: boolean;
  hidden?: boolean;
  manualclass?: string;
}

export type DatePresetKey = 'all' | 'today' | 'this_week' | 'this_month' | 'custom';

export interface RfqToolbarProps<
  SortValue extends string,
  AmountValue extends string,
> {
  styles: Record<string, string>;
  searchValue: string;
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  sortValue: SortValue;
  onSortChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  sortOptions: FilterOption<SortValue>[];
  postedOnValue: DatePresetKey;
  onPostedOnChange: (preset: DatePresetKey, customRange?: { startDate: Date | null; endDate: Date | null }) => void;
  customPostedOnRange?: { startDate: Date | null; endDate: Date | null };
  amountValue: AmountValue;
  onAmountChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  amountOptions: FilterOption<AmountValue>[];
  actionButton?: ToolbarAction;
  extraFilter?: ReactNode;
}

export const RfqToolbar = <
  SortValue extends string,
  AmountValue extends string,
>({
  styles,
  searchValue,
  onSearchChange,
  sortValue,
  onSortChange,
  sortOptions,
  postedOnValue,
  onPostedOnChange,
  customPostedOnRange = { startDate: null, endDate: null },
  amountValue,
  onAmountChange,
  amountOptions,
  actionButton,
  extraFilter
}: RfqToolbarProps<SortValue, AmountValue>) => {
  const showDefaultFilters = !extraFilter;
  const [isPostedDropdownOpen, setIsPostedDropdownOpen] = useState(false);
  const [localPostedRange, setLocalPostedRange] = useState(customPostedOnRange);
  const postedDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalPostedRange(customPostedOnRange);
  }, [customPostedOnRange]);

  const datePresets = [
    { label: 'All', value: 'all' as DatePresetKey },
    { label: 'Today', value: 'today' as DatePresetKey, range: isoDateToday },
    { label: 'This Week', value: 'this_week' as DatePresetKey, range: ThisWeekDate },
    { label: 'This Month', value: 'this_month' as DatePresetKey, range: ThisMonthDate },
    { label: 'Custom', value: 'custom' as DatePresetKey },
  ];

  const handleDatePresetSelect = useCallback(
    (presetKey: DatePresetKey) => {
      if (presetKey === 'all') {
        onPostedOnChange('all');
        setIsPostedDropdownOpen(false);
        return;
      }

      if (presetKey === 'custom') {
        onPostedOnChange('custom', localPostedRange);
        setIsPostedDropdownOpen(true);
        return;
      }

      const preset = datePresets.find((option) => option.value === presetKey);
      if (preset?.range && typeof preset.range === 'object') {
        const customRange = {
          startDate: moment(preset.range.startDate).toDate(),
          endDate: moment(preset.range.endDate).toDate(),
        };
        onPostedOnChange(presetKey, customRange);
        setLocalPostedRange(customRange);
        setIsPostedDropdownOpen(false);
        return;
      }

      onPostedOnChange(presetKey);
      setIsPostedDropdownOpen(false);
    },
    [datePresets, localPostedRange, onPostedOnChange],
  );

  const handleCustomDateChange = useCallback((key: 'startDate' | 'endDate', date: Date | null) => {
    setLocalPostedRange((prevRange) => ({
      ...prevRange,
      [key]: date,
    }));
  }, []);

  const handleApplyCustomDates = useCallback(() => {
    if (!localPostedRange.startDate || !localPostedRange.endDate) {
      toast.error('Please select both start and end dates');
      return;
    }

    const start = moment(localPostedRange.startDate).startOf('day');
    const end = moment(localPostedRange.endDate).endOf('day');

    if (start.isAfter(end)) {
      toast.error('Start date is greater than End date');
      return;
    }

    onPostedOnChange('custom', localPostedRange);
    setIsPostedDropdownOpen(false);
  }, [localPostedRange, onPostedOnChange]);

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
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPostedDropdownOpen]);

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

  return (
    <div className={styles.toolbar}>
      <div className={styles.searchField}>
        <SearchIcon className={styles.searchIcon} />
        <input
          type="search"
          placeholder="Search by RFQ ID or Name"
          value={searchValue}
          onChange={onSearchChange}
          className={styles.searchInput}
        />
      </div>

      <div className={styles.selectGroup}>
        {showDefaultFilters && (
          <>
            <div ref={postedDropdownRef} className={styles.selectWrapper}>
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
                          handleDatePresetSelect(preset.value);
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
                            handleDatePresetSelect(preset.value);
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
                    <div className={styles.customDateRange} onClick={(e) => e.stopPropagation()}>
                      <DatePicker
                        selected={localPostedRange.startDate}
                        onChange={(date) => {
                          handleCustomDateChange('startDate', date);
                        }}
                        onClickOutside={(e) => e.stopPropagation()}
                        placeholderText="From"
                        maxDate={localPostedRange.endDate ?? new Date()}
                        className={styles.dateInput}
                      />
                      <DatePicker
                        selected={localPostedRange.endDate}
                        onChange={(date) => {
                          handleCustomDateChange('endDate', date);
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
                            handleApplyCustomDates();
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

            <label className={styles.selectWrapper}>
              <select value={amountValue} onChange={onAmountChange} className={styles.select}>
                {amountOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        <label className={styles.selectWrapper}>
          <select value={sortValue} onChange={onSortChange} className={styles.select}>
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {extraFilter}
      </div>

      {actionButton && !actionButton.hidden && (
        <ActionButton
          label={actionButton.label}
          onClick={actionButton.onClick}
          variant={actionButton.variant}
          icon={actionButton.icon}
          disabled={actionButton.disabled}
          styles={styles}
          manualclass={actionButton.manualclass}
        />
      )}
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

