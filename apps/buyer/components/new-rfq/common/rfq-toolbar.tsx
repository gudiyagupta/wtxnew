import {
  ChangeEvent,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ActionButton, ButtonVariant } from '../ui component/rfq-ui';
import styles from './new-toolbar.module.css';
import { getKycStatus } from 'apps/buyer/utils/functions';

export interface FilterOption<T extends string> {
  label: string;
  value: T;
  hidden?: boolean;
}

export interface ToolbarAction {
  label: string;
  onClick: () => void;
  variant?: ButtonVariant;
  icon?: ReactNode;
  disabled?: boolean;
  hidden?: boolean;
  manualclass?: string;
  placeholder?: string;
  buyerData?: any;
}

export interface RfqToolbarProps<
  StatusValue extends string,
  SortValue extends string
> {
  searchValue: string;
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  rankSort?: boolean;
  onRankSortChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  statusValue?: StatusValue;
  onStatusChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  statusOptions?: FilterOption<StatusValue>[];
  sortValue: SortValue;
  onSortChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  sortOptions: FilterOption<SortValue>[];
  actionButton?: any;
  placeholder?: string;
  minRating?: number | null;
  onMinRatingChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  minRatingPlaceholder?: string;
  showSortFilter?: boolean;
  showStatusFilter?: boolean;
  showRatingFilter?: boolean;
  showDateFilter?: boolean;
  showAiFilter?: boolean;
  dateFilterContent?: ReactNode;
  buyerData?: any;
  // "Update type" filter (All / New Updates / Quote Updates) - opt-in, rendered
  // directly to the right of the sort filter.
  showUpdateTypeFilter?: boolean;
  updateTypeValue?: string;
  onUpdateTypeChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  updateTypeOptions?: FilterOption<string>[];
}

export const RfqToolbar = <
  StatusValue extends string,
  SortValue extends string
>({
  searchValue,
  onSearchChange,
  rankSort,
  onRankSortChange,
  statusValue,
  onStatusChange,
  statusOptions,
  sortValue,
  onSortChange,
  sortOptions,
  actionButton,
  placeholder,
  minRating,
  onMinRatingChange,
  minRatingPlaceholder,
  showSortFilter,
  showStatusFilter,
  showRatingFilter,
  showDateFilter,
  showAiFilter,
  dateFilterContent,
  buyerData,
  showUpdateTypeFilter,
  updateTypeValue,
  onUpdateTypeChange,
  updateTypeOptions,
}: RfqToolbarProps<StatusValue, SortValue>) => (
  <>
    <div className={styles.toolbar}>
      <div className={styles.searchField}>
        <SearchIcon className={styles.searchIcon} />
        <input
          type="search"
          placeholder={placeholder || 'Search by product name'}
          value={searchValue}
          onChange={onSearchChange}
          className={styles.searchInput}
        />
      </div>

      <div className={styles.selectGroup}>
        {showRatingFilter && (
          <label className={styles.selectWrapper}>
            <select
              value={minRating ?? ''}
              onChange={onMinRatingChange}
              className={styles.select}
            >
              <option value="">{minRatingPlaceholder || 'Min rating'}</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        )}

        {showStatusFilter && (
          <ToolbarSelect
            value={statusValue}
            onChange={onStatusChange}
            options={statusOptions}
          />
        )}

        {showSortFilter && (
          <ToolbarSelect
            value={sortValue}
            onChange={onSortChange}
            options={sortOptions}
          />
        )}

        {showUpdateTypeFilter && (
          <ToolbarSelect
            value={updateTypeValue}
            onChange={onUpdateTypeChange}
            options={updateTypeOptions}
          />
        )}

        {showDateFilter && (
          <div className={styles.selectWrapper}>{dateFilterContent}</div>
        )}
      </div>
      {actionButton && getKycStatus(buyerData?.kyc) === false && (
        <div className={styles.actionButtonSlot}>
          <button
            className={styles.actionButtonprimary}
            onClick={() => {
              window.location.href = '/app/new-rfq/rfq-selection';
            }}
          >
            Post New Requirement
          </button>
        </div>
      )}
    </div>
    <div>
      {showAiFilter && typeof rankSort === 'boolean' && onRankSortChange && (
        <div className="d-flex align-items-center gap-2 float-right">
          <input
            type="checkbox"
            className={styles.aiCheckBox}
            checked={rankSort}
            onChange={onRankSortChange}
          />
          <label className={styles.aiText}>AI Recommended</label>
        </div>
      )}
    </div>
  </>
);

interface ToolbarSelectProps<T extends string> {
  value?: T | number | null;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  options?: FilterOption<T>[];
}

const ToolbarSelect = <T extends string>({
  value,
  onChange,
  options = [],
}: ToolbarSelectProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const selectedLabel = useMemo(() => {
    const selectedOption = options.find(
      (option) => String(option.value) === String(value ?? '')
    );
    return selectedOption?.label || options[0]?.label || 'Select';
  }, [options, value]);

  const visibleOptions = useMemo(
    () => options.filter((option) => !option.hidden),
    [options]
  );

  const handleSelect = (selectedValue: T) => {
    if (onChange) {
      onChange({
        target: { value: selectedValue },
      } as unknown as ChangeEvent<HTMLSelectElement>);
    }
    setIsOpen(false);
  };

  return (
    <div className={styles.selectWrapper} ref={selectRef}>
      <button
        type="button"
        className={styles.selectTrigger}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={styles.selectTriggerLabel}>{selectedLabel}</span>
        <span
          className={`${styles.selectTriggerArrow} ${
            isOpen ? styles.selectTriggerArrowOpen : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className={styles.selectMenu} role="listbox">
          {visibleOptions.map((option) => {
            const active = String(option.value) === String(value ?? '');
            return (
              <button
                key={String(option.value)}
                type="button"
                className={`${styles.selectMenuItem} ${
                  active ? styles.selectMenuItemActive : ''
                }`}
                onClick={() => handleSelect(option.value)}
                role="option"
                aria-selected={active}
              >
                {option.label}
              </button>
            );
          })}
        </div>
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
